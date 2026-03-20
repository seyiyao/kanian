'use strict';

/**
 * KPI 4 – Wiederholungsquote (strukturell korrekt)
 *
 * Kontextdefinition:
 * mandant_id + frage_id + pruefbereich_id
 * Zeitraum: 6 Monate
 * status <> 'verworfen'
 *
 * Berechnung:
 * repeatRate = (Kontexte mit >=2 / alle Kontexte) * 100
 *
 * Rein lesend.
 * Keine Seiteneffekte.
 */

async function getRepeatRate(pgClient, mandantId) {

  if (!pgClient) {
    throw new Error('pgClient missing in getRepeatRate');
  }

  if (!mandantId) {
    throw new Error('mandantId missing in getRepeatRate');
  }

  const query = `
    WITH recent AS (
      SELECT
        m.frage_id,
        s.pruefbereich_id
      FROM begehungen_massnahmen m
      JOIN begehungen_sessions s
        ON s.uuid = m.session_id
      WHERE m.mandant_id = $1
        AND m.status <> 'verworfen'
        AND s.durchfuehrung > NOW() - INTERVAL '6 months'
    ),
    grouped AS (
      SELECT
        frage_id,
        pruefbereich_id,
        COUNT(*) AS cnt
      FROM recent
      GROUP BY
        frage_id,
        pruefbereich_id
    )
    SELECT
      COUNT(*) FILTER (WHERE cnt >= 2) AS repeated_contexts,
      COUNT(*) AS total_contexts
    FROM grouped
  `;

  const { rows } = await pgClient.query(query, [mandantId]);

  const repeated = Number(rows[0].repeated_contexts) || 0;
  const total = Number(rows[0].total_contexts) || 0;

  if (total === 0) {
    return 0;
  }

  return Number(((repeated / total) * 100).toFixed(2));
}

module.exports = {
  getRepeatRate
};