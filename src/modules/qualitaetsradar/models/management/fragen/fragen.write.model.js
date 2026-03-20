const { v4: uuidv4 } = require('uuid');
const { getFrageByUUID } = require('./fragen.model');
const { canonicalHash } = require('@utils/canonicalHash.util');

/* =========================================================
   UPDATE FRAGE (nicht strukturell)
========================================================= */
async function updateFrage(
  pgClient,
  uuid,
  mandant_id,
  data,
  updated_by = null
) {

  const current = await getFrageByUUID(pgClient, uuid, mandant_id);
  if (!current) throw new Error('❌ Frage nicht gefunden.');

  // 🔐 Invariant-Check
  if (
    current.pruefbereich_id == null ||
    current.answer_set_key == null ||
    current.answer_set_version == null
  ) {
    throw new Error('❌ Inkonsistente Frage: Pflichtfelder fehlen.');
  }

  // 🔒 Defensive Fallback – Identität darf nie von leerem POST abhängen
  const frageText = data.frage ?? current.frage;

  /* -------------------------------------------------------
     Versionierung (Snapshot vor Update)
  ------------------------------------------------------- */
  const versionRes = await pgClient.query(
    `
    SELECT COALESCE(MAX(version_nr),0) AS last
    FROM begehungen_fragen_versionen
    WHERE frage_uuid = $1
    `,
    [uuid]
  );

  const nextVersion = Number(versionRes.rows[0].last) + 1;

  await pgClient.query(
    `
    INSERT INTO begehungen_fragen_versionen
      (frage_uuid, version_nr, daten, erstellt_von)
    VALUES ($1, $2, $3, $4)
    `,
    [uuid, nextVersion, JSON.stringify(current), updated_by]
  );

  /* -------------------------------------------------------
     Canonical Hash neu berechnen
  ------------------------------------------------------- */
  const newHash = canonicalHash({
    mandant_id,
    frage: frageText,
    answer_set_key: current.answer_set_key,
    answer_set_version: current.answer_set_version,
    pruefbereich_id: current.pruefbereich_id
  });

  /* -------------------------------------------------------
     Update
  ------------------------------------------------------- */
  const res = await pgClient.query(
    `
    UPDATE begehungen_fragen
    SET frage = $1,
        beschreibung = $2,
        pflichtfeld = $3,
        aktiv = $4,
        negativ_bis = $5,
        canonical_hash = $6
    WHERE uuid = $7
      AND mandant_id = $8
    RETURNING *
    `,
    [
      frageText,
      data.beschreibung ?? null,
      !!data.pflichtfeld,
      data.aktiv !== false,
      data.negativ_bis ?? null,
      newHash,
      uuid,
      mandant_id
    ]
  );

  if (res.rowCount === 0) {
    throw new Error('❌ Frage nicht gefunden.');
  }

  return res.rows[0];
}

/* =========================================================
   DUPLIZIEREN
========================================================= */
async function dupliziereFrage(
  pgClient,
  uuid,
  mandant_id,
  created_by = null
) {
  await pgClient.query('BEGIN');

  try {
    const original = await getFrageByUUID(pgClient, uuid, mandant_id);
    if (!original) throw new Error('❌ Frage nicht gefunden.');

    if (
      original.pruefbereich_id == null ||
      original.answer_set_key == null ||
      original.answer_set_version == null
    ) {
      throw new Error('❌ Inkonsistente Frage: Pflichtfelder fehlen.');
    }

    const newUuid = uuidv4();
    const newFrage = `${original.frage} (Kopie)`;

    const newHash = canonicalHash({
      mandant_id,
      frage: newFrage,
      answer_set_key: original.answer_set_key,
      answer_set_version: original.answer_set_version,
      pruefbereich_id: original.pruefbereich_id
    });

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
        original.template_id,
        newFrage,
        original.beschreibung,
        original.answer_set_key,
        original.answer_set_version,
        original.position,
        original.pflichtfeld,
        original.pruefbereich_id,
        newHash
      ]
    );

    await pgClient.query('COMMIT');
    return res.rows[0];

  } catch (err) {
    await pgClient.query('ROLLBACK');
    throw err;
  }
}

module.exports = {
  updateFrage,
  dupliziereFrage
};