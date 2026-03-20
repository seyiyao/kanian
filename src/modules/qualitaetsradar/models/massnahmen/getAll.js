const { isUUID } = require('@utils/type.utils');

async function getAll(
  pgClient,
  mandant_id,
  { status, kategorie, q, from, to, limit = 20, offset = 0, themes } = {}
) {
  const where = ['m.mandant_id = $1'];
  const params = [mandant_id];
  let i = 2;

  // 🔥 ENTERPRISE: Ticket ist Wahrheit
  if (status === 'offen') {
    where.push(`
      t.status IS NOT NULL
      AND t.status NOT IN ('verified','closed','archived')
    `);
  } else if (status === 'erledigt') {
    where.push(`
      t.status IN ('verified','closed','archived')
    `);
  } else if (status) {
    where.push(`t.status = $${i++}`);
    params.push(status);
  }

  if (isUUID(kategorie)) {
    where.push(`k.uuid = $${i++}`);
    params.push(kategorie);
  }
// 🔐 Theme Scope (Expert)
if (themes && Array.isArray(themes) && themes.length > 0) {
  where.push(`k.theme = ANY($${i++})`);
  params.push(themes);
}
  // 🔒 Datumfilter (Session ist Wahrheit)
  if (from) {
    where.push(`s.durchfuehrung >= $${i++}`);
    params.push(from);
  }

  if (to) {
    where.push(`s.durchfuehrung <= $${i++}`);
    params.push(to);
  }

  if (q) {
    where.push(`
      (
        f.frage ILIKE $${i}
        OR m.beschreibung ILIKE $${i}
        OR m.massnahme_text ILIKE $${i}
        OR k.titel ILIKE $${i}
      )
    `);
    params.push(`%${q}%`);
    i++;
  }

  params.push(limit, offset);

  const res = await pgClient.query(
    `
SELECT
  m.*,
  f.frage,
  s.durchfuehrung,
  k.titel AS kategorie_titel,
  t.status   AS ticket_status,
  t.ticket_nr,
  t.due_date,
  t.id       AS ticket_id
FROM begehungen_massnahmen m
JOIN begehungen_fragen f ON f.uuid = m.frage_id
JOIN begehungen_sessions s ON s.uuid = m.session_id
LEFT JOIN begehungen_session_fragen sf
  ON sf.session_id = s.uuid
 AND sf.frage_uuid = m.frage_id
LEFT JOIN begehungen_pruefbereiche k
  ON k.uuid = (sf.daten->>'pruefbereich_id')::uuid
LEFT JOIN tickets t 
  ON t.id = m.ticket_id
 AND t.tenant_id = m.mandant_id
WHERE ${where.join(' AND ')}
ORDER BY m.erstellt_am DESC
LIMIT $${i++}
OFFSET $${i}
    `,
    params
  );

  return res.rows;
}

module.exports = getAll;