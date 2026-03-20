const { v4: uuidv4 } = require('uuid');
const model = require('@qualitaetsradar-models/management/fragen');
const { canonicalHash } = require('@utils/canonicalHash.util');

async function updateFrageGuard({
    pgClient,
    uuid,
    mandant_id,
    data,
    updated_by
  }) {
  
    console.log('══════════════════════════════');
    console.log('🟦 GUARD START');
    console.log('UUID:', uuid);
    console.log('Mandant:', mandant_id);
    console.log('Incoming Data:', data);
    console.log('Updated By:', updated_by);
  
    await pgClient.query('BEGIN');
    console.log('🟦 TRANSACTION BEGIN');
  
    try {
  
      const current = await model.getFrageByUUID(
        pgClient,
        uuid,
        mandant_id
      );
  
      console.log('🟦 Current DB Object:', current);
  
      if (!current) {
        throw new Error('❌ Frage nicht gefunden.');
      }
  
      const pruefbereichId =
        current.pruefbereich?.uuid || current.pruefbereich_id;
  
      console.log('🟦 Resolved pruefbereichId:', pruefbereichId);
  
      if (!pruefbereichId) {
        throw new Error('❌ Inkonsistente Frage: Prüfbereich fehlt.');
      }
  
      if (
        data.pruefbereich_id &&
        data.pruefbereich_id !== pruefbereichId
      ) {
        throw new Error('❌ Prüfbereichwechsel ist unzulässig.');
      }
  
      const strukturGeaendert =
        data.answer_set_key &&
        data.answer_set_key !== current.answer_set_key;
  
      console.log('🟦 Struktur geändert?:', strukturGeaendert);
      console.log('🟦 Current AnswerSet:', current.answer_set_key, current.answer_set_version);
  
      // 🟢 Normaler Update-Fall
      if (!strukturGeaendert) {
  
        console.log('🟩 Normal Update Path');
  
        const updated = await model.updateFrage(
          pgClient,
          uuid,
          mandant_id,
          data,
          updated_by
        );
  
        console.log('🟩 Updated Result:', updated);
  
        await pgClient.query('COMMIT');
        console.log('🟩 COMMIT');
  
        return {
          type: 'update',
          frage: updated
        };
      }
  
      console.log('🟥 Structural Change Path');
  
      if (!data.answer_set_key || !data.answer_set_version) {
        console.log('🟥 Missing structural parameters:', data);
        throw new Error('❌ Strukturänderung ohne vollständiges AnswerSet.');
      }
  
      await pgClient.query(
        `
        UPDATE begehungen_fragen
        SET aktiv = false
        WHERE uuid = $1
          AND mandant_id = $2
        `,
        [uuid, mandant_id]
      );
  
      console.log('🟥 Alte Frage deaktiviert');
  
      const newUuid = uuidv4();
  
      console.log('🟥 New UUID:', newUuid);
  
      console.log('🟥 Hash Input Structural:', {
        mandant_id,
        frage: data.frage,
        answer_set_key: data.answer_set_key,
        answer_set_version: data.answer_set_version,
        pruefbereich_id: pruefbereichId
      });
  
      const newHash = canonicalHash({
        mandant_id,
        frage: data.frage,
        answer_set_key: data.answer_set_key,
        answer_set_version: data.answer_set_version,
        pruefbereich_id: pruefbereichId
      });
  
      console.log('🟥 Generated Hash:', newHash);
  
      const res = await pgClient.query(
        `
        INSERT INTO begehungen_fragen
        (
          uuid,
          mandant_id,
          template_id,
          frage,
          beschreibung,
          answer_set_key,
          answer_set_version,
          position,
          pflichtfeld,
          aktiv,
          pruefbereich_id,
          canonical_hash
        )
        VALUES
        ($1,$2,$3,$4,$5,$6,$7,$8,$9,true,$10,$11)
        RETURNING *
        `,
        [
          newUuid,
          mandant_id,
          current.template_id,
          data.frage,
          data.beschreibung,
          data.answer_set_key,
          data.answer_set_version,
          current.position,
          data.pflichtfeld,
          pruefbereichId,
          newHash
        ]
      );
  
      console.log('🟥 Insert Result:', res.rows[0]);
  
      await pgClient.query('COMMIT');
      console.log('🟥 COMMIT');
  
      return {
        type: 'structural',
        frage: res.rows[0]
      };
  
    } catch (err) {
  
      console.log('🟥 ROLLBACK');
      await pgClient.query('ROLLBACK');
  
      console.error('🟥 GUARD ERROR:', err);
      throw err;
    }
  }

module.exports = { updateFrageGuard };