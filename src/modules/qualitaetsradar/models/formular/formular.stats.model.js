const { isUUID } = require('@utils/type.utils');
const { normalizeDateFilters } = require('@utils/date.util');
const { normalizeAnswer } = require('@utils/normalizeAnswer.util');

/**
 * 📊 Antwort-Statistik
 * EVENT-SICHT:
 * Antwort → Session → Prüfbereich
 */
async function getAntwortStatistik(
  pgClient,
  mandant_id,
  { from, to, kategorie, themes } = {}
) {
  const { fromDate, toDate } = normalizeDateFilters(from, to);

  const conditions = ['s.mandant_id = $1'];
  const params = [mandant_id];
  let i = 2;

  if (fromDate) {
    conditions.push(`s.durchfuehrung >= $${i++}`);
    params.push(fromDate);
  }

  if (toDate) {
    conditions.push(`s.durchfuehrung <= $${i++}`);
    params.push(toDate);
  }

  if (isUUID(kategorie)) {
    conditions.push(`s.pruefbereich_id = $${i++}`);
    params.push(kategorie);
  }

  // 🔐 Theme Scope für Expert
if (themes && Array.isArray(themes) && themes.length > 0) {
  conditions.push(`pb.theme = ANY($${i++})`);
  params.push(themes);
}
  const res = await pgClient.query(
    `
    SELECT
      pb.uuid  AS pruefbereich_id,
      pb.titel AS pruefbereich,
      f.frage,
      COALESCE(NULLIF(a.antwort::text, ''), '—') AS raw_antwort,
      COUNT(*) AS anzahl
    FROM begehungen_antworten a
    JOIN begehungen_sessions s
      ON s.uuid = a.session_id
    JOIN begehungen_fragen f
      ON f.uuid = a.frage_id
    LEFT JOIN begehungen_pruefbereiche pb
      ON pb.uuid = s.pruefbereich_id
    WHERE ${conditions.join(' AND ')}
    GROUP BY pb.uuid, pb.titel, f.frage, raw_antwort
    ORDER BY pb.titel, f.frage
    `,
    params
  );

  return res.rows.map(r => ({
    pruefbereich_id: r.pruefbereich_id,
    pruefbereich: r.pruefbereich,
    frage: r.frage,
    antwort: normalizeAnswer(r.raw_antwort),
    anzahl: Number(r.anzahl)
  }));
}

/**
 * 📈 Session-Statistik (Zeitverlauf)
 */
async function getSessionStatistik(
  pgClient,
  mandant_id,
  { from, to, themes } = {}
) {

  const { fromDate, toDate } = normalizeDateFilters(from, to);

  const conditions = ['s.mandant_id = $1'];
  const params = [mandant_id];
  let i = 2;

  if (fromDate) {
    conditions.push(`s.durchfuehrung >= $${i++}`);
    params.push(fromDate);
  }

  if (toDate) {
    conditions.push(`s.durchfuehrung <= $${i++}`);
    params.push(toDate);
  }

  // 🔐 Theme Scope für Expert
  if (themes && Array.isArray(themes) && themes.length > 0) {
    conditions.push(`pb.theme = ANY($${i++})`);
    params.push(themes);
  }

  const res = await pgClient.query(
`
SELECT
  DATE_TRUNC('month', s.durchfuehrung) AS monat,
  COUNT(*) AS anzahl
FROM begehungen_sessions s
LEFT JOIN begehungen_pruefbereiche pb
  ON pb.uuid = s.pruefbereich_id
WHERE ${conditions.join(' AND ')}
GROUP BY monat
ORDER BY monat ASC
`,
    params
  );

  return res.rows.map(r => ({
    monat: r.monat,
    anzahl: Number(r.anzahl)
  }));
}

module.exports = {
  getAntwortStatistik,
  getSessionStatistik
};
