const { isUUID } = require('@utils/type.utils');
const { normalizeDateFilters } = require('@utils/date.util');
const { normalizeAnswer } = require('@utils/normalizeAnswer.util');
const answerSetsModel = require('@tenant/system/answerSets.model');

/* ==================================================
   📋 Alle Sessions eines Mandanten (NUR mit Snapshot)
================================================== */

async function getSessionsByUser(
  pgClient,
  mandant_id,
  { limit = 20, offset = 0, from, to, kategorie, themes } = {}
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
    conditions.push(`pb.uuid = $${i++}`);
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
  s.uuid,
  s.durchfuehrung,
  s.durchfuehrender_name,
  pb.titel AS kategorie_titel,
  COUNT(DISTINCT a.frage_id) AS antworten_count
FROM begehungen_sessions s

JOIN begehungen_session_fragen sf
  ON sf.session_id = s.uuid

JOIN begehungen_antworten a
  ON a.session_id = s.uuid
 AND a.frage_id = sf.frage_uuid

LEFT JOIN begehungen_pruefbereiche pb
  ON pb.uuid = s.pruefbereich_id

WHERE ${conditions.join(' AND ')}

GROUP BY
  s.uuid,
  s.durchfuehrung,
  s.durchfuehrender_name,
  pb.titel

ORDER BY s.durchfuehrung DESC, s.uuid DESC
LIMIT $${i++} OFFSET $${i}
`,
    [...params, limit, offset]
  );

  return res.rows;
}

/* ==================================================
   📝 Fragen aus SNAPSHOT
================================================== */

async function getFragenBySession(pgClient, mandant_id, session_id) {

  const { rows } = await pgClient.query(
`
SELECT
  (sf.daten->>'uuid')::uuid AS uuid,
  sf.daten->>'frage' AS frage,
  sf.daten->>'beschreibung' AS beschreibung,
  (sf.daten->>'pflichtfeld')::bool AS pflichtfeld,
  sf.position,
  sf.daten->>'answer_set_key' AS answer_set_key,
  (sf.daten->>'answer_set_version')::int AS answer_set_version
FROM begehungen_session_fragen sf
JOIN begehungen_sessions s
  ON s.uuid = sf.session_id
WHERE sf.session_id = $1
  AND s.mandant_id = $2
ORDER BY sf.position ASC
`,
    [session_id, mandant_id]
  );

  for (const r of rows) {

    r.answer_set_component = 'TextInput';
    r.answer_set_options = [];

    if (r.answer_set_key && r.answer_set_version) {

      const as = await answerSetsModel.getAnswerSet(
        pgClient,
        r.answer_set_key,
        r.answer_set_version
      );

      if (as?.scale_definition) {

        r.answer_set_component =
          as.scale_definition.component || 'TextInput';

        r.answer_set_options =
          as.scale_definition.options || [];
      }
    }
  }

  return rows;
}

/* ==================================================
   🧾 Antworten einer Session
================================================== */

async function getAntwortenBySession(pgClient, mandant_id, session_id) {

  const res = await pgClient.query(
`
SELECT 
  ba.session_id,
  ba.frage_id,
  sf.frage_uuid,
  sf.daten->>'frage' AS frage,
  ba.antwort,
  ba.kommentar,
  (sf.daten->>'pflichtfeld')::bool AS pflichtfeld,
  sf.position,
  sf.daten->>'answer_set_key' AS answer_set_key,
  (sf.daten->>'answer_set_version')::int AS answer_set_version
FROM begehungen_antworten ba
JOIN begehungen_sessions s
  ON s.uuid = ba.session_id
JOIN begehungen_session_fragen sf
  ON sf.session_id = ba.session_id
 AND sf.frage_uuid = ba.frage_id
WHERE ba.session_id = $1
  AND s.mandant_id = $2
ORDER BY sf.position ASC
`,
    [session_id, mandant_id]
  );

  const antworten = [];

  for (const r of res.rows) {

    let antwort = r.antwort;

    if (Array.isArray(antwort) || String(antwort || '').startsWith('[')) {
      try {
        antwort = JSON.parse(antwort);
      } catch (err) {
        console.warn('[getAntwortenBySession] Invalid JSON answer');
      }
    }

    let antwort_component = 'TextInput';

    if (r.answer_set_key && r.answer_set_version) {

      const as = await answerSetsModel.getAnswerSet(
        pgClient,
        r.answer_set_key,
        r.answer_set_version
      );

      if (as?.scale_definition?.component) {
        antwort_component = as.scale_definition.component;
      }
    }

    antworten.push({
      ...r,
      antwort,
      antwort_component
    });
  }

  return antworten;
}

/* ==================================================
   🔎 Sessions mit gleicher Antwort
================================================== */

async function getSessionsByFrageAntwort(
  pgClient,
  mandant_id,
  fachbereiche,
  frage_id,
  antwort
) {

  if (!frage_id || antwort == null) {
    return { sessions: [], counter: 0 };
  }

  if (!Array.isArray(fachbereiche) || fachbereiche.length === 0) {
    return { sessions: [], counter: 0 };
  }

  const normalizedAntwort = normalizeAnswer(antwort);

  const res = await pgClient.query(
`
SELECT
  s.uuid,
  s.durchfuehrung,
  s.durchfuehrender_name,
  a.kommentar
FROM begehungen_antworten a
JOIN begehungen_sessions s
  ON s.uuid = a.session_id
JOIN begehungen_session_fragen sf
  ON sf.session_id = s.uuid
 AND sf.frage_uuid = a.frage_id
WHERE a.frage_id = $1
  AND s.mandant_id = $2
  AND s.pruefbereich_id = ANY($3::uuid[])
  AND (
    LOWER(TRIM(a.antwort)) = $4
    OR (
      a.antwort ~ '^\\s*\\[.*\\]\\s*$'
      AND EXISTS (
        SELECT 1
        FROM jsonb_array_elements_text(a.antwort::jsonb) v
        WHERE LOWER(TRIM(v)) = $4
      )
    )
  )
`,
    [frage_id, mandant_id, fachbereiche, normalizedAntwort]
  );

  return { sessions: res.rows, counter: res.rows.length };
}

/* ==================================================
   📄 Session Detail
================================================== */

async function getSessionDetail(pgClient, mandant_id, themes, session_id) {

  const sessionRes = await pgClient.query(
`
SELECT
  s.uuid,
  s.mandant_id,
  s.durchfuehrung,
  s.durchfuehrender_name
FROM begehungen_sessions s
LEFT JOIN begehungen_pruefbereiche pb
  ON pb.uuid = s.pruefbereich_id
WHERE s.uuid = $1
  AND s.mandant_id = $2
  AND ($3::text[] IS NULL OR pb.theme = ANY($3))
LIMIT 1
`,
[session_id, mandant_id, themes]
  );

  if (sessionRes.rowCount === 0) {
    return { session: null, antworten: [] };
  }

  const session = sessionRes.rows[0];

  const pbRes = await pgClient.query(
`
SELECT pb.titel
FROM begehungen_sessions s
LEFT JOIN begehungen_pruefbereiche pb
  ON pb.uuid = s.pruefbereich_id
WHERE s.uuid = $1
  AND s.mandant_id = $2
  AND ($3::text[] IS NULL OR pb.theme = ANY($3))
LIMIT 1
`,
[session_id, mandant_id, themes]
  );

  session.pruefbereich_titel =
    pbRes.rows[0]?.titel || '—';

  const antworten = await getAntwortenBySession(
    pgClient,
    mandant_id,
    session_id
  );

  return { session, antworten };
}

/* ==================================================
   📦 Antworten mehrerer Sessions
================================================== */

async function getAntwortenBySessions(pgClient, mandant_id, sessionIds = []) {

  if (!Array.isArray(sessionIds) || sessionIds.length === 0) {
    return [];
  }

  const res = await pgClient.query(
`
SELECT
  ba.session_id,
  ba.frage_id,
  sf.position,
  sf.daten->>'frage' AS frage,
  ba.antwort,
  ba.kommentar,
  pb.titel AS pruefbereich
FROM begehungen_antworten ba
JOIN begehungen_sessions s
  ON s.uuid = ba.session_id
JOIN begehungen_session_fragen sf
  ON sf.session_id = ba.session_id
 AND sf.frage_uuid = ba.frage_id
LEFT JOIN begehungen_pruefbereiche pb
  ON pb.uuid = s.pruefbereich_id
WHERE s.mandant_id = $1
  AND ba.session_id = ANY($2::uuid[])
ORDER BY ba.session_id ASC, sf.position ASC
`,
    [mandant_id, sessionIds]
  );

  return res.rows;
}

module.exports = {
  getSessionsByUser,
  getFragenBySession,
  getAntwortenBySession,
  getSessionsByFrageAntwort,
  getSessionDetail,
  getAntwortenBySessions
};