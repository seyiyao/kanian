'use strict';

const { getRepeatRate } = require('./kpi/repeatRate.service');

/**
 * =========================================================
 * Executive KPI Aggregation
 * Rein lesend. Keine Workflow-Änderung.
 * =========================================================
 *
 * RiskIndex 2.0 – Gewichtetes Qualitätsmodell
 *
 * riskIndex =
 *   (overdueRate   * 0.4)
 * + (repeatRate    * 0.3)
 * + (negativeTrend * 0.3)
 *
 * Skala 0–100
 * =========================================================
 */

async function getExecutiveKpis(pgClient, mandant_id) {

  /* KPI 1 – Überfälligkeitsquote */

  const overdueQuery = `
    SELECT
      COUNT(*) FILTER (
        WHERE
          m.status = 'offen'
          AND (
            t.status IS NULL
            OR t.status IN ('open','in_progress','ready_for_review','reopened')
          )
      ) AS total_open,

      COUNT(*) FILTER (
        WHERE
          m.status = 'offen'
          AND (
            t.status IS NULL
            OR t.status IN ('open','in_progress','ready_for_review','reopened')
          )
          AND t.due_date IS NOT NULL
          AND t.due_date < NOW()
      ) AS total_overdue
    FROM begehungen_massnahmen m
    LEFT JOIN tickets t
      ON t.id = m.ticket_id
     AND t.tenant_id = m.mandant_id
    WHERE m.mandant_id = $1
  `;

  const overdueRes = await pgClient.query(overdueQuery, [mandant_id]);

  const totalOpen = Number(overdueRes.rows[0]?.total_open) || 0;
  const totalOverdue = Number(overdueRes.rows[0]?.total_overdue) || 0;

  const overdueRate =
    totalOpen === 0
      ? 0
      : Number(((totalOverdue / totalOpen) * 100).toFixed(2));


  /* KPI 2 – Ø Umsetzungsdauer */

  const resolutionQuery = `
    SELECT
      ROUND(
        AVG(
          EXTRACT(EPOCH FROM (erledigt_am - erstellt_am)) / 86400
        ),
        2
      ) AS avg_days
    FROM begehungen_massnahmen
    WHERE mandant_id = $1
      AND status = 'erledigt'
      AND erledigt_am IS NOT NULL
  `;

  const resolutionRes = await pgClient.query(resolutionQuery, [mandant_id]);

  const avgResolutionDays =
    Number(resolutionRes.rows[0]?.avg_days) || 0;


  /* KPI 3 – Negativtrend */
  const negativeTrendQuery = `
  WITH current_period AS (
    SELECT
      COUNT(*) AS total,
      COUNT(*) FILTER (
        WHERE LOWER(a.antwort) IN ('no','partial')
      ) AS negative
    FROM begehungen_antworten a
    JOIN begehungen_sessions s
      ON s.uuid = a.session_id
    JOIN begehungen_session_fragen sf
      ON sf.session_id = a.session_id
     AND sf.frage_uuid = a.frage_id
    WHERE s.mandant_id = $1
      AND s.durchfuehrung > NOW() - INTERVAL '3 months'
  ),
  previous_period AS (
    SELECT
      COUNT(*) AS total,
      COUNT(*) FILTER (
        WHERE LOWER(a.antwort) IN ('no','partial')
      ) AS negative
    FROM begehungen_antworten a
    JOIN begehungen_sessions s
      ON s.uuid = a.session_id
    JOIN begehungen_session_fragen sf
      ON sf.session_id = a.session_id
     AND sf.frage_uuid = a.frage_id
    WHERE s.mandant_id = $1
      AND s.durchfuehrung
        BETWEEN NOW() - INTERVAL '6 months'
            AND NOW() - INTERVAL '3 months'
  )
  SELECT
    c.total AS current_total,
    c.negative AS current_negative,
    p.total AS previous_total,
    p.negative AS previous_negative
  FROM current_period c, previous_period p
`;

  const trendRes = await pgClient.query(negativeTrendQuery, [mandant_id]);
  const trendRow = trendRes.rows[0] || {};

  const currentRate =
    trendRow.current_total === 0
      ? 0
      : trendRow.current_negative / trendRow.current_total;

  const previousRate =
    trendRow.previous_total === 0
      ? 0
      : trendRow.previous_negative / trendRow.previous_total;

  let negativeTrend = (currentRate - previousRate) * 100;
  negativeTrend = isNaN(negativeTrend)
    ? 0
    : Number(negativeTrend.toFixed(2));


  /* KPI 4 – Wiederholungsquote */

  const repeatRate = await getRepeatRate(pgClient, mandant_id);


  /* KPI 5 – RiskIndex 2.0 */

  let riskIndex =
      (overdueRate   * 0.4)
    + (repeatRate    * 0.3)
    + (negativeTrend * 0.3);

  riskIndex = Number(riskIndex.toFixed(2));

  return {
    overdueRate,
    avgResolutionDays,
    negativeTrend,
    repeatRate,
    riskIndex
  };
}

module.exports = {
  getExecutiveKpis
};