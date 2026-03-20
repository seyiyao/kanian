const Pruefbereiche =
  require('@qualitaetsradar-models/management/pruefbereiche');

async function getFreigegebeneMassnahmen({
  pgClient,
  mandant_id,
  user,
  query
}) {

  const {
    status,
    kategorie,
    from,
    to,
    mode = 'list',
    page = 1,
    limit = 20
  } = query;

  const offset = (page - 1) * limit;

  // --------------------------------------------------
// 🔐 Theme Scope (Expert nur eigene Themen)
// --------------------------------------------------

const b = user?.begehungen;

const themes =
  b?.role === 'expert' &&
  Array.isArray(b.themes) &&
  b.themes.length > 0
    ? b.themes
    : null;

  const values = [mandant_id];
  let paramIndex = 2;

  let where = `
    WHERE m.mandant_id = $1
    AND m.ticket_id IS NOT NULL
  `;

  // 🔐 Expert Theme Filter
if (themes) {
  where += ` AND pb.theme = ANY($${paramIndex})`;
  values.push(themes);
  paramIndex++;
}

  // --------------------------------------------------
  // 🔹 Universeller Ticket-Status-Filter
  // --------------------------------------------------

  if (status && status !== 'overdue') {
    where += ` AND t.status = $${paramIndex}`;
    values.push(status);
    paramIndex++;
  }

  // --------------------------------------------------
  // 🔹 Sonderfall: Überfällig
  // --------------------------------------------------

  if (status === 'overdue') {
    where += `
      AND t.status NOT IN ('verified','closed','archived')
      AND t.due_date IS NOT NULL
      AND t.due_date < NOW()
    `;
  }

  // --------------------------------------------------
  // 🔹 Kategorie
  // --------------------------------------------------

  if (kategorie) {
    where += ` AND pb.uuid = $${paramIndex}`;
    values.push(kategorie);
    paramIndex++;
  }

  // --------------------------------------------------
  // 📅 Zeitraum Filter (Sitzung)
  // --------------------------------------------------

  if (from) {
    where += ` AND s.durchfuehrung::date >= $${paramIndex}`;
    values.push(from);
    paramIndex++;
  }

  if (to) {
    where += ` AND s.durchfuehrung::date <= $${paramIndex}`;
    values.push(to);
    paramIndex++;
  }

  // --------------------------------------------------
  // 🔢 COUNT für Pagination
  // --------------------------------------------------

  const countResult = await pgClient.query(
    `
    SELECT COUNT(*)::int AS total
    FROM begehungen_massnahmen m
    JOIN tickets t
      ON t.id = m.ticket_id
     AND t.tenant_id = m.mandant_id
    LEFT JOIN begehungen_sessions s
      ON s.uuid = m.session_id
    LEFT JOIN begehungen_pruefbereiche pb
      ON pb.uuid = s.pruefbereich_id
    ${where}
    `,
    values
  );

  const totalCount = countResult.rows[0].total;
  const totalPages = Math.max(1, Math.ceil(totalCount / limit));

  // --------------------------------------------------
  // 📄 Daten laden
  // --------------------------------------------------

  const result = await pgClient.query(
    `
    SELECT
      m.*,
      t.ticket_nr,
      t.status AS ticket_status,
      t.due_date,
      s.durchfuehrung,
      pb.titel AS kategorie_titel
    FROM begehungen_massnahmen m
    JOIN tickets t
      ON t.id = m.ticket_id
     AND t.tenant_id = m.mandant_id
    LEFT JOIN begehungen_sessions s
      ON s.uuid = m.session_id
    LEFT JOIN begehungen_pruefbereiche pb
      ON pb.uuid = s.pruefbereich_id
    ${where}
    ORDER BY m.erstellt_am DESC
    LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `,
    [...values, limit, offset]
  );

  // --------------------------------------------------
  // 📂 Kategorien
  // --------------------------------------------------

  const kategorien =
    await Pruefbereiche.getActivePruefbereiche(
      pgClient,
      mandant_id,
      { begehungen: user }
    );

  // --------------------------------------------------
  // 🧾 Titel
  // --------------------------------------------------

  let title = 'Freigegebene Maßnahmen';

  if (mode === 'management') {
    if (status === 'overdue') title = 'Überfällige Maßnahmen';
    if (status === 'offen') title = 'Offene Maßnahmen';
  }

  return {
    massnahmen: result.rows,
    kategorien,
    pagination: { page, totalPages, totalCount, limit },
    title,
    mode
  };
}

module.exports = { getFreigegebeneMassnahmen };