const { isUUID } = require('@utils/type.utils');
const { normalizeDateFilters } = require('@utils/date.util');

// ==================================================
// 📤 Sessions für EXPORT (KEINE Hard Rules!)
// ==================================================
async function getSessionsForExport(
  pgClient,
  mandant_id,
  { from, to, kategorie } = {}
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

  const res = await pgClient.query(
    `
    SELECT
      s.uuid,
      s.durchfuehrung,
      s.durchfuehrender_name,
      pb.titel AS kategorie_titel
    FROM begehungen_sessions s
    LEFT JOIN begehungen_pruefbereiche pb
      ON pb.uuid = s.pruefbereich_id
    WHERE ${conditions.join(' AND ')}
    ORDER BY s.durchfuehrung DESC, s.uuid DESC
    `,
    params
  );

  return res.rows;
}  
 
async function getSessionsForExportSnapshot(
  pgClient,
  mandant_id,
  { from, to, kategorie } = {}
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

  const res = await pgClient.query(
    `
    SELECT
      s.uuid,
      s.durchfuehrung,
      s.durchfuehrender_name,
      s.pruefbereich_id,
      pb.titel AS kategorie_titel
    FROM begehungen_sessions s
    LEFT JOIN begehungen_pruefbereiche pb
      ON pb.uuid = s.pruefbereich_id
    WHERE ${conditions.join(' AND ')}
    ORDER BY s.durchfuehrung DESC, s.uuid DESC
    `,
    params
  );

  return res.rows;
}

module.exports = {
  getSessionsForExport,
  getSessionsForExportSnapshot
};