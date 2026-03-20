const model = require('@qualitaetsradar-models/management/fragen');
const { getLatestAnswerSet } = require('@tenant/system/answerSets.model');
const { flashAndRedirect, flashErrorAndRedirect } = require('@utils/flash');
const { isUUID } = require('@utils/type.utils');

module.exports = async function createFrage(req, res) {

  const mandant_id =
    req.session?.user?.mandant_id || req.mandant_id;

  if (!mandant_id) {
    return flashErrorAndRedirect(
      req, res,
      '❌ Nicht eingeloggt.',
      '/login'
    );
  }

  const client = req.pgClient;

  const query = new URLSearchParams({
    kategorie: req.body.pruefbereich_id || ''
  }).toString();

  try {

    await client.query('BEGIN');

    const {
      frage,
      beschreibung,
      answer_set_key,
      pflichtfeld,
      pruefbereich_id
    } = req.body;

    console.log('CREATE INPUT:', req.body);

    if (!isUUID(pruefbereich_id)) {
      throw new Error('❌ Ungültiger Prüfbereich.');
    }

    if (!frage || !frage.trim()) {
      throw new Error('❌ Fragetext fehlt.');
    }

    if (!answer_set_key) {
      throw new Error('❌ Antwortset fehlt.');
    }

    const normalizedKey =
      String(answer_set_key).trim().toUpperCase();

    const set = await getLatestAnswerSet(
      client,
      normalizedKey
    );

    console.log('ANSWER SET:', set);

    if (!set || !set.version) {
      throw new Error(
        `❌ Antwortset ${normalizedKey} ungültig.`
      );
    }

    const positionRes = await client.query(
      `
      SELECT COALESCE(MAX(position), 0) + 1 AS next_position
      FROM begehungen_fragen
      WHERE mandant_id = $1
        AND pruefbereich_id = $2
      `,
      [mandant_id, pruefbereich_id]
    );

    const nextPosition =
      positionRes.rows[0].next_position;

    await model.createFrage(client, {
      mandant_id,
      frage: frage.trim(),
      beschreibung: beschreibung || null,
      answer_set_key: set.key,
      answer_set_version: set.version,
      position: nextPosition,
      pflichtfeld:
        pflichtfeld === '1' ||
        pflichtfeld === 'on',
      aktiv: true,
      pruefbereich_id
    });

    await client.query('COMMIT');

    return flashAndRedirect(
      req,
      res,
      'success',
      '✅ Frage erstellt.',
      `/qualitaetsradar/management/fragen?${query}`
    );

  } catch (err) {

    try {
      await client.query('ROLLBACK');
    } catch (rollbackErr) {
      console.error('[createFrage] ROLLBACK failed:', rollbackErr.message);
    }

    console.error('CREATE ERROR:', err);

    return flashErrorAndRedirect(
      req,
      res,
      err.message || '❌ Fehler beim Erstellen.',
      `/qualitaetsradar/management/fragen?${query}`
    );
  }
};