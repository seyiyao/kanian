'use strict';

/**
 * ENTERPRISE GOVERNANCE
 * Theme Risk Overview – SNAPSHOT-STABIL
 *
 * Keine Logikänderung.
 * Nur Strukturabsicherung.
 */

async function getThemeRiskOverview(pgClient, mandantId) {

  if (!pgClient) {
    throw new Error('pgClient missing in getThemeRiskOverview');
  }

  if (!mandantId) {
    throw new Error('mandantId missing in getThemeRiskOverview');
  }

  const query = `
  WITH antworten_basis AS (
    SELECT
      s.uuid AS session_id,
      s.durchfuehrung,
      (sf.daten->>'pruefbereich_id')::uuid AS pruefbereich_id,
      a.antwort
    FROM begehungen_sessions s
    JOIN begehungen_antworten a
      ON a.session_id = s.uuid
    JOIN begehungen_session_fragen sf
      ON sf.session_id = a.session_id
     AND sf.frage_uuid = a.frage_id
    WHERE s.mandant_id = $1
  ),

  current_period AS (
    SELECT
      pb.theme,
      COUNT(*) FILTER (WHERE LOWER(antwort) IN ('negativ','no','partial'))::numeric /
      NULLIF(COUNT(*), 0) AS negativquote
    FROM antworten_basis ab
    JOIN begehungen_pruefbereiche pb
      ON pb.uuid = ab.pruefbereich_id
     AND pb.mandant_id = $1
    WHERE ab.durchfuehrung >= NOW() - INTERVAL '3 months'
    GROUP BY pb.theme
  ),

  previous_period AS (
    SELECT
      pb.theme,
      COUNT(*) FILTER (WHERE LOWER(antwort) IN ('negativ','no','partial'))::numeric /
      NULLIF(COUNT(*), 0) AS negativquote
    FROM antworten_basis ab
    JOIN begehungen_pruefbereiche pb
      ON pb.uuid = ab.pruefbereich_id
     AND pb.mandant_id = $1
    WHERE ab.durchfuehrung >= NOW() - INTERVAL '6 months'
      AND ab.durchfuehrung < NOW() - INTERVAL '3 months'
    GROUP BY pb.theme
  ),

  offene_massnahmen AS (
    SELECT
      pb.theme,
      COUNT(*) AS offene
    FROM begehungen_massnahmen m
    JOIN begehungen_session_fragen sf
      ON sf.session_id = m.session_id
     AND sf.frage_uuid = m.frage_id
    JOIN begehungen_pruefbereiche pb
      ON pb.uuid = (sf.daten->>'pruefbereich_id')::uuid
     AND pb.mandant_id = $1
    WHERE m.mandant_id = $1
      AND m.status NOT IN ('erledigt', 'archiviert')
    GROUP BY pb.theme
  ),

  ueberfaellige_massnahmen AS (
    SELECT
      pb.theme,
      COUNT(*) AS ueberfaellig
    FROM begehungen_massnahmen m
    JOIN begehungen_session_fragen sf
      ON sf.session_id = m.session_id
     AND sf.frage_uuid = m.frage_id
    JOIN begehungen_pruefbereiche pb
      ON pb.uuid = (sf.daten->>'pruefbereich_id')::uuid
     AND pb.mandant_id = $1
    WHERE m.mandant_id = $1
      AND m.status NOT IN ('erledigt', 'archiviert')
      AND m.frist IS NOT NULL
      AND m.frist < NOW()
    GROUP BY pb.theme
  )

  SELECT
    COALESCE(c.theme, p.theme, o.theme, u.theme) AS theme,

    ROUND(COALESCE(c.negativquote, 0) * 100, 2) AS negativquote_aktuell,
    ROUND(COALESCE(p.negativquote, 0) * 100, 2) AS negativquote_vorperiode,

    ROUND(
      (COALESCE(c.negativquote, 0) - COALESCE(p.negativquote, 0)) * 100,
      2
    ) AS trend_delta,

    COALESCE(o.offene, 0) AS offene_massnahmen,
    COALESCE(u.ueberfaellig, 0) AS ueberfaellige_massnahmen

  FROM current_period c
  FULL OUTER JOIN previous_period p
    ON c.theme = p.theme
  FULL OUTER JOIN offene_massnahmen o
    ON COALESCE(c.theme, p.theme) = o.theme
  FULL OUTER JOIN ueberfaellige_massnahmen u
    ON COALESCE(c.theme, p.theme, o.theme) = u.theme

  ORDER BY trend_delta DESC NULLS LAST;
  `;

  const { rows } = await pgClient.query(query, [mandantId]);

  return rows.map(r => ({
    theme: r.theme,
    negativquoteAktuell: Number(r.negativquote_aktuell) || 0,
    negativquoteVorperiode: Number(r.negativquote_vorperiode) || 0,
    trendDelta: Number(r.trend_delta) || 0,
    offeneMassnahmen: Number(r.offene_massnahmen) || 0,
    ueberfaelligeMassnahmen: Number(r.ueberfaellige_massnahmen) || 0
  }));
}

module.exports = {
  getThemeRiskOverview
};