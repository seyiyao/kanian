'use strict';

/**
 * Speichert einen Ignore-Eintrag für einen Maßnahmenvorschlag.
 * Governance-Identität:
 * mandant_id + frage_id + pruefbereich_id + session_id
 */

module.exports = async function addIgnore(
  pgClient,
  mandant_id,
  frage_id,
  pruefbereich_id,
  session_id,
  user_id
) {

  await pgClient.query(
    `
    INSERT INTO begehungen_vorschlag_ignore
    (
      mandant_id,
      frage_id,
      pruefbereich_id,
      session_id,
      ignored_by
    )
    VALUES ($1, $2, $3, $4, $5)
    ON CONFLICT (mandant_id, frage_id, pruefbereich_id, session_id)
    DO NOTHING
    `,
    [mandant_id, frage_id, pruefbereich_id, session_id, user_id]
  );

};