'use strict';

/**
 * =========================================================
 * ENTERPRISE GOVERNANCE – STRUCTURAL REPEAT ANALYSIS
 * SNAPSHOT-STABIL
 * =========================================================
 *
 * Definition bleibt UNVERÄNDERT.
 * Anzeige-Daten werden aus Session-Snapshot gelesen.
 *
 * Keine Logikänderung.
 * Nur Stabilisierung.
 * =========================================================
 */

async function getTopRepeatedQuestions(pgClient, mandantId) {

  if (!pgClient) {
    throw new Error('pgClient missing in getTopRepeatedQuestions');
  }

  if (!mandantId) {
    throw new Error('mandantId missing in getTopRepeatedQuestions');
  }

  const query = `
    WITH recent AS (
      SELECT
        m.frage_id,
        s.pruefbereich_id,
        COUNT(*) AS anzahl
      FROM begehungen_massnahmen m
      JOIN begehungen_sessions s
        ON s.uuid = m.session_id
      WHERE m.mandant_id = $1
        AND m.status <> 'verworfen'
        AND s.durchfuehrung > NOW() - INTERVAL '6 months'
      GROUP BY
        m.frage_id,
        s.pruefbereich_id
      HAVING COUNT(*) >= 3
    )
    SELECT
      r.frage_id,
      r.pruefbereich_id,
      r.anzahl,

      -- SNAPSHOT-TITEL
      COALESCE(
        MAX(sf.daten->>'frage'),
        '[Archivierte Frage]'
      ) AS frage_titel,

      COALESCE(
        MAX(pb.titel),
        '[Archivierter Prüfbereich]'
      ) AS pruefbereich,

      MAX(pb.theme) AS theme

    FROM recent r

    -- 🔒 Snapshot-Join
    LEFT JOIN begehungen_session_fragen sf
      ON sf.frage_uuid = r.frage_id

    LEFT JOIN begehungen_pruefbereiche pb
      ON pb.uuid = r.pruefbereich_id
      AND pb.mandant_id = $1

    GROUP BY
      r.frage_id,
      r.pruefbereich_id,
      r.anzahl

    ORDER BY r.anzahl DESC
    LIMIT 10
  `;

  const { rows } = await pgClient.query(query, [mandantId]);

  return rows.map(r => ({
    frageId: r.frage_id,
    pruefbereichId: r.pruefbereich_id,
    frageTitel: r.frage_titel,
    pruefbereich: r.pruefbereich,
    theme: r.theme,
    anzahl: Number(r.anzahl) || 0
  }));
}

module.exports = {
  getTopRepeatedQuestions
};