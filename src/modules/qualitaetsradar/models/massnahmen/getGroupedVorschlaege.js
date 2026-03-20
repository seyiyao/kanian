const { normalizeDateFilters } = require('@utils/date.util');
const { normalizeAnswer } = require('@utils/normalizeAnswer.util');
const { isAntwortNegativ } = require('@tenant/system/answerNegativity.service');
const { requiresReview } = require('@tenant/system/answerReview.service');
const answerSetsModel = require('@tenant/system/answerSets.model');
const buildConditions = require('./_shared/buildConditions');

async function getGroupedVorschlaege(
  pgClient,
  mandant_id,
  { from, to, kategorie, limit, offset, countOnly, themes, created_by } = {}

) {

  const { fromDate, toDate } = normalizeDateFilters(from, to);

  const { conditions, params } = buildConditions({
    mandant_id,
    fromDate,
    toDate,
    kategorie
  });

  // 🔐 EXECUTOR SCOPE (NEU)
// Nur eigene Begehungen (Session basiert)
if (created_by !== null && created_by !== undefined) {
  conditions.push(`s.durchfuehrender_user_id = $${params.length + 1}`);
  params.push(created_by);
}
  // 🔐 Theme Scope (Expert)
if (themes && Array.isArray(themes) && themes.length > 0) {
  conditions.push(`pb.theme = ANY($${params.length + 1})`);
  params.push(themes);
}
  const baseQuery = `
  FROM begehungen_antworten a

  JOIN begehungen_sessions s
    ON s.uuid = a.session_id

  JOIN begehungen_fragen f
    ON f.uuid = a.frage_id
   AND f.mandant_id = s.mandant_id

  JOIN begehungen_pruefbereiche pb
    ON pb.uuid = s.pruefbereich_id
   AND pb.mandant_id = s.mandant_id

  WHERE ${conditions.join(' AND ')}

AND NOT EXISTS (
  SELECT 1
  FROM begehungen_vorschlag_ignore i
  WHERE
    i.mandant_id = s.mandant_id
    AND i.frage_id = f.uuid
    AND i.pruefbereich_id = s.pruefbereich_id
    AND i.session_id = s.uuid
)

  AND NOT EXISTS (
    SELECT 1
    FROM begehungen_massnahmen m
    JOIN tickets t
      ON t.id = m.ticket_id
     AND t.tenant_id = m.mandant_id
    WHERE
      m.mandant_id = s.mandant_id
      AND m.frage_id = f.uuid
      AND m.pruefbereich_id = s.pruefbereich_id
      AND t.status NOT IN ('verified','closed','archived')
  )
  `;

  // --------------------------------------------------
  // COUNT MODE (für Pagination)
  // --------------------------------------------------

  if (countOnly) {

    const countQuery = `
    SELECT COUNT(*) FROM (
      SELECT f.uuid, s.pruefbereich_id
      ${baseQuery}
      GROUP BY f.uuid, s.pruefbereich_id
    ) x
    `;

    const { rows } = await pgClient.query(countQuery, params);

    return parseInt(rows[0].count, 10);
  }

  // --------------------------------------------------
  // DATA QUERY
  // --------------------------------------------------

  const dataQuery = `
SELECT DISTINCT ON (f.uuid, s.pruefbereich_id, a.antwort)
  f.uuid AS frage_id,
  f.frage,
  f.answer_set_key,
  f.answer_set_version,
  s.pruefbereich_id,
  pb.theme AS kategorie_theme,
  a.antwort,
  COUNT(*) OVER (
    PARTITION BY f.uuid, s.pruefbereich_id, a.antwort
  ) AS anzahl,
  s.durchfuehrung AS last_durchfuehrung,
  a.session_id
${baseQuery}
ORDER BY
  f.uuid,
  s.pruefbereich_id,
  a.antwort,
  s.durchfuehrung DESC
LIMIT $${params.length + 1}
OFFSET $${params.length + 2}

  `;

  const res = await pgClient.query(dataQuery, [
    ...params,
    limit || 50,
    offset || 0
  ]);

  const answerSetCache = new Map();
  const groupedMap = new Map();

  for (const row of res.rows) {

    const normalized = normalizeAnswer(row.antwort);

    if (!normalized || normalized === '—') continue;

    let answerSet = null;

    if (row.answer_set_key && row.answer_set_version) {

      const cacheKey = `${row.answer_set_key}_${row.answer_set_version}`;

      if (!answerSetCache.has(cacheKey)) {

        const loaded = await answerSetsModel.getAnswerSet(
          pgClient,
          row.answer_set_key,
          row.answer_set_version
        );

        answerSetCache.set(cacheKey, loaded);

      }

      answerSet = answerSetCache.get(cacheKey);
    }

    const negativ = await isAntwortNegativ({
      answer: normalized,
      answerSet
    });

    const review = requiresReview({
      answer: normalized,
      answerSet
    });

    if (!negativ && !review) continue;

    const key = `${row.frage_id}_${row.pruefbereich_id}_${normalized}`;

    const status = negativ ? 'negativ' : 'review';

    if (!groupedMap.has(key)) {

      groupedMap.set(key, {
        frage_id: row.frage_id,
        frage: row.frage,
        pruefbereich_id: row.pruefbereich_id,
        antwort: normalized,
        anzahl: parseInt(row.anzahl, 10),
        status,
        last_durchfuehrung: row.last_durchfuehrung,
        session_id: row.session_id,
        kategorie_theme: row.kategorie_theme
      });

    }

  }

  return Array.from(groupedMap.values());

}

module.exports = getGroupedVorschlaege;