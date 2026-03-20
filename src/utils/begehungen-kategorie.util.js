// 📁 utils/kategorie.util.js
async function resolveKategorieId(pgClient, mandant_id, value) {
  if (!value) return null;

  // Falls schon eine UUID → direkt zurückgeben
  const isUuid = /^[0-9a-fA-F-]{8}-[0-9a-fA-F-]{4}-[0-9a-fA-F-]{4}-[0-9a-fA-F-]{4}-[0-9a-fA-F-]{12}$/;
  if (isUuid.test(value)) return value;

  // Sonst nach Titel suchen
  const res = await pgClient.query(
    `SELECT uuid FROM begehungen_pruefbereiche 
     WHERE mandant_id = $1 AND titel = $2 LIMIT 1`,
    [mandant_id, value]
  );
  return res.rows[0]?.uuid || null;
}

module.exports = { resolveKategorieId };
