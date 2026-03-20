'use strict';

const { v4: uuidv4 } = require('uuid');
const { normalizeAnswer } = require('@utils/normalizeAnswer.util');
const { isUUID } = require('@utils/type.utils');

/**
 * 🧱 CREATE MASSNAHME (Enterprise-safe)
 *
 * 🔒 Regeln:
 * - Maßnahme MUSS ein Ticket haben (ticket_id Pflicht)
 * - Kein "offen" ohne Ticket (DB Constraint bleibt aktiv)
 * - Keine Zwischenzustände (kein draft nötig)
 *
 * @param {Object} pgClient
 * @param {Object} data
 */
async function createMassnahme(pgClient, data) {

  const {
    mandant_id,
    session_id,
    frage_id,
    beschreibung,
    ticket_id,            // 🔥 PFLICHT
    user_id = null,
    form_nr = null,
    status = 'offen'      // bleibt erlaubt, da ticket_id vorhanden
  } = data;

  /* =====================================================
     🛑 VALIDATION
  ===================================================== */

  if (!isUUID(mandant_id)) {
    throw new Error('Ungültige mandant_id.');
  }

  if (!isUUID(session_id)) {
    throw new Error('Ungültige oder fehlende session_id.');
  }

  if (!isUUID(frage_id)) {
    throw new Error('Ungültige frage_id.');
  }

  if (!isUUID(ticket_id)) {
    throw new Error('ticket_id ist erforderlich und muss gültig sein.');
  }

  const normalizedText = normalizeAnswer(beschreibung);

  if (!normalizedText || normalizedText === '—') {
    throw new Error('Leere oder ungültige Beschreibung.');
  }

  /* =====================================================
     🔎 SESSION CHECK (Tenant Isolation)
  ===================================================== */

  const check = await pgClient.query(
    `
    SELECT 1
    FROM begehungen_sessions
    WHERE uuid = $1
      AND mandant_id = $2
    LIMIT 1
    `,
    [session_id, mandant_id]
  );

  if (check.rowCount === 0) {
    throw new Error('Session nicht gefunden oder Zugriff nicht erlaubt.');
  }

  /* =====================================================
     🧱 INSERT
  ===================================================== */

  let res;

  try {
    res = await pgClient.query(
      `
      INSERT INTO begehungen_massnahmen (
        uuid,
        mandant_id,
        session_id,
        frage_id,
        pruefbereich_id,
        beschreibung,
        massnahme_text,
        status,
        ticket_id,          -- 🔥 NEU (zwingend)
        erstellt_von,
        form_nr
      )
      SELECT
        $1,
        $2,
        s.uuid,
        $3,
        s.pruefbereich_id,
        $4,
        $4,
        $5,
        $6,
        $7,
        $8
      FROM begehungen_sessions s
      WHERE s.uuid = $9
        AND s.mandant_id = $2
      RETURNING *
      `,
      [
        uuidv4(),           // $1
        mandant_id,         // $2
        frage_id,           // $3
        normalizedText,     // $4
        status,             // $5
        ticket_id,          // $6 🔥
        user_id,            // $7
        form_nr,            // $8
        session_id          // $9
      ]
    );

  } catch (err) {

    /* =====================================================
       ⚠️ UNIQUE / BUSINESS RULE HANDLING
    ===================================================== */

    if (err.code === '23505') {
      throw new Error(
        '⚠️ Für diese Frage im Prüfbereich existiert bereits eine offene Maßnahme.'
      );
    }

    throw err;
  }

  if (!res || res.rowCount === 0) {
    throw new Error('Einfügen der Maßnahme fehlgeschlagen.');
  }

  return res.rows[0];
}

module.exports = createMassnahme;