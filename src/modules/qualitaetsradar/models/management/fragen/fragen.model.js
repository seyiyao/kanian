const { v4: uuidv4 } = require('uuid');
const { getAnswerSet } = require('@tenant/system/answerSets.model.js');
const { buildAntwortsetDTO } = require('./fragen.helpers.js');
const { canonicalHash } = require('@utils/canonicalHash.util');

/**
 * 🔁 Positionen aktualisieren
 */
async function updateFragenPosition(pgClient, mandant_id, reihenfolge) {
  try {
    await pgClient.query('BEGIN');

    for (const item of reihenfolge) {
      await pgClient.query(
        `
        UPDATE begehungen_fragen
        SET position = $1
        WHERE uuid = $2
          AND mandant_id = $3
        `,
        [item.position, item.uuid, mandant_id]
      );
    }

    await pgClient.query('COMMIT');
    return { success: true, updated: reihenfolge.length };
  } catch (err) {
    await pgClient.query('ROLLBACK');
    throw err;
  }
}

/**
 * 🔍 Einzelne Frage laden (kontextgebunden 1:1)
 */
async function getFrageByUUID(pgClient, uuid, mandant_id) {
  const res = await pgClient.query(
    `
    SELECT 
      f.*,
      p.titel AS pruefbereich_titel,
      p.theme AS pruefbereich_theme
    FROM begehungen_fragen f
    JOIN begehungen_pruefbereiche p
      ON p.uuid = f.pruefbereich_id
    WHERE f.uuid = $1
      AND f.mandant_id = $2
    `,
    [uuid, mandant_id]
  );

  if (res.rowCount === 0) return null;

  const frage = res.rows[0];

  let antwortset = buildAntwortsetDTO({ source: 'none' });

  if (frage.answer_set_key) {
    const set = await getAnswerSet(
      pgClient,
      String(frage.answer_set_key).trim().toUpperCase(),
      frage.answer_set_version
    );

    if (set) {
      antwortset = buildAntwortsetDTO({
        source: 'system',
        key: set.key,
        label: set.label,
        version: frage.answer_set_version,
        werte: set.scale_definition
      });
    }
  }

  return {
    ...frage,
    antwortset,
    pruefbereich: {
      uuid: frage.pruefbereich_id,
      titel: frage.pruefbereich_titel,
      theme: frage.pruefbereich_theme
    }
  };
}

/**
 * 📋 Alle aktiven Fragen laden (kontextrein)
 */
async function getAllFragenMitAntwortsets(pgClient, mandant_id) {
  const res = await pgClient.query(
    `
    SELECT uuid
    FROM begehungen_fragen
    WHERE mandant_id = $1
      AND aktiv = true
    ORDER BY position ASC
    `,
    [mandant_id]
  );

  const fragen = [];

  for (const row of res.rows) {
    const frage = await getFrageByUUID(
      pgClient,
      row.uuid,
      mandant_id
    );
    if (frage) fragen.push(frage);
  }

  return fragen;
}

/**
 * ➕ Frage erstellen (deterministisch, kontextgebunden)
 */
async function createFrage(pgClient, frageData) {
  const {
    mandant_id,
    template_id = null,
    frage,
    answer_set_key = null,
    answer_set_version = null,
    position = 0,
    pflichtfeld = false,
    aktiv = true,
    beschreibung = null,
    negativ_bis = null,
    pruefbereich_id
  } = frageData;

  if (!pruefbereich_id) {
    throw new Error('Pruefbereich_id ist erforderlich.');
  }

  const uuid = uuidv4();

  const normalizedAnswerSetKey = answer_set_key
    ? String(answer_set_key).trim().toUpperCase()
    : null;

  const hash = canonicalHash({
    mandant_id,
    frage,
    answer_set_key: normalizedAnswerSetKey,
    answer_set_version,
    pruefbereich_id
  });

  try {
    const insertRes = await pgClient.query(
      `
      INSERT INTO begehungen_fragen
      (
        uuid,
        mandant_id,
        template_id,
        frage,
        answer_set_key,
        answer_set_version,
        antwortset_id,
        position,
        pflichtfeld,
        aktiv,
        beschreibung,
        negativ_bis,
        pruefbereich_id,
        canonical_hash
      )
      VALUES
      ($1,$2,$3,$4,$5,$6,NULL,$7,$8,$9,$10,$11,$12,$13)
      RETURNING *
      `,
      [
        uuid,
        mandant_id,
        template_id,
        frage,
        normalizedAnswerSetKey,
        normalizedAnswerSetKey ? answer_set_version : null,
        Number.isInteger(position) ? position : 0,
        !!pflichtfeld,
        !!aktiv,
        beschreibung,
        negativ_bis,
        pruefbereich_id,
        hash
      ]
    );

    return insertRes.rows[0];

  } catch (err) {
    if (err.code === '23505') {
      throw new Error('Diese Frage existiert bereits in diesem Prüfbereich.');
    }
    throw err;
  }
}

module.exports = {
  getAllFragenMitAntwortsets,
  getFrageByUUID,
  createFrage,
  updateFragenPosition
};