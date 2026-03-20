'use strict';

const { getAllFragenMitAntwortsets, getFrageByUUID } =
  require('./fragen.model');

/**
 * Gruppiert alle Fragen nach Thema
 */
async function getAllFragenNachThema(pgClient, mandant_id) {
  try {
    const fragen = await getAllFragenMitAntwortsets(
      pgClient,
      mandant_id
    );

    const nachThema = {};

    for (const frage of fragen) {
      const themaId = frage.thema_id || 'unsortiert';

      if (!nachThema[themaId]) {
        nachThema[themaId] = [];
      }

      nachThema[themaId].push(frage);
    }

    return nachThema;
  } catch (err) {
    console.error(
      '[DB][Fragen] ❌ Fehler bei getAllFragenNachThema:',
      err
    );
    throw new Error(
      '❌ Fehler beim Laden der Fragen nach Thema.'
    );
  }
}

/**
 * Lädt alle aktiven Fragen eines Themes
 */
async function getFragenByTheme(
  pgClient,
  mandant_id,
  theme
) {
  const res = await pgClient.query(
    `
    SELECT f.uuid
    FROM begehungen_fragen f
    JOIN begehungen_pruefbereiche pb
      ON pb.uuid = f.pruefbereich_id
    WHERE f.mandant_id = $1
      AND f.aktiv = true
      AND pb.theme = $2
      AND pb.aktiv = true
    ORDER BY f.position ASC
    `,
    [mandant_id, theme]
  );

  const fragen = [];

  for (const row of res.rows) {
    const frage = await getFrageByUUID(
      pgClient,
      row.uuid,
      mandant_id
    );

    if (frage) {
      fragen.push(frage);
    }
  }

  return fragen;
}

/**
 * Lädt alle Fragen eines Templates
 */
async function getFragenByTemplate(
  pgClient,
  mandant_id,
  template_id
) {
  const res = await pgClient.query(
    `
    SELECT uuid
    FROM begehungen_fragen
    WHERE mandant_id = $1
      AND template_id = $2
      AND aktiv = true
    ORDER BY position ASC
    `,
    [mandant_id, template_id]
  );

  const fragen = [];

  for (const row of res.rows) {
    const frage = await getFrageByUUID(
      pgClient,
      row.uuid,
      mandant_id
    );

    if (frage) {
      fragen.push(frage);
    }
  }

  return fragen;
}

module.exports = {
  getAllFragenNachThema,
  getFragenByTheme,
  getFragenByTemplate
};