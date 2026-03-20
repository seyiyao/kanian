'use strict';

/**
 * KANIAN Integrity Checker
 *
 * Prüft systemkritische Datenkonsistenz.
 * Wird regelmäßig vom Core-Cronjob ausgeführt.
 *
 * Isolation:
 * - nutzt übergebenes DB-Objekt
 * - öffnet selbst keine DB-Verbindung
 */

async function runIntegrityCheck(db) {

  const issues = [];

  try {

    /* -------------------------------------------------- */
    /* Tickets ohne Source                                */
    /* -------------------------------------------------- */

    const ticketCheck = await db.query(`
      SELECT id
      FROM tickets
      WHERE source_id IS NULL
    `);

    if (ticketCheck.rows.length) {

      issues.push({
        type: 'TICKET_SOURCE_MISSING',
        count: ticketCheck.rows.length
      });

    }

    /* -------------------------------------------------- */
    /* Maßnahmen ohne Session                             */
    /* -------------------------------------------------- */

    const massnahmenCheck = await db.query(`
      SELECT id
      FROM begehungen_massnahmen
      WHERE session_id IS NULL
    `);

    if (massnahmenCheck.rows.length) {

      issues.push({
        type: 'MASSNAHME_SESSION_MISSING',
        count: massnahmenCheck.rows.length
      });

    }

  } catch (err) {

    console.error('[IntegrityCheck]', err.message);

  }

  return issues;

}

module.exports = {
  runIntegrityCheck
};