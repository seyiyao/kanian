/**
 * 📦 Pagination Utility
 * ---------------------
 * Zentraler Helper für paginierte DB-Abfragen und View-Metadaten.
 * Unterstützt:
 *  - sichere Defaultwerte
 *  - Berechnung von LIMIT / OFFSET
 *  - Erzeugung von Pagination-Metadaten für Views
 *  - Integration in EJS-QueryStrings
 */

 /**
  * 🧮 Berechnet OFFSET und LIMIT
  * @param {number|string} page - aktuelle Seite (1-basiert)
  * @param {number|string} limit - Anzahl Einträge pro Seite
  * @returns {{ page: number, limit: number, offset: number }}
  */
function getPagination(page = 1, limit = 10) {
  page = parseInt(page, 10);
  limit = parseInt(limit, 10);

  if (isNaN(page) || page < 1) page = 1;
  if (isNaN(limit) || limit < 1 || limit > 1000) limit = 10;

  const offset = (page - 1) * limit;
  return { page, limit, offset };
}

/**
 * 🧾 Erstellt ein Pagination-Metadatenobjekt für die View
 * @param {number} totalCount - Gesamtanzahl der Datensätze
 * @param {number} page - aktuelle Seite
 * @param {number} limit - Anzahl pro Seite
 * @returns {{ page:number, limit:number, totalCount:number, totalPages:number, hasPrev:boolean, hasNext:boolean }}
 */
function buildPaginationMeta(totalCount = 0, page = 1, limit = 10) {
  const totalPages = Math.max(Math.ceil(totalCount / limit), 1);
  const safePage = Math.min(Math.max(page, 1), totalPages);

  return {
    page: safePage,
    limit,
    totalCount,
    totalPages,
    hasPrev: safePage > 1,
    hasNext: safePage < totalPages
  };
}

/**
 * 🔗 Baut Query-String für EJS-Links (ohne page=)
 * @param {object} query - z. B. req.query
 * @param {string[]} excludeKeys - Keys, die entfernt werden sollen (Standard: ['page'])
 * @returns {string} - Beispiel: "status=open&team=123"
 */
function buildQueryString(query = {}, excludeKeys = ['page']) {
  return Object.entries(query)
    .filter(([k, v]) => v && !excludeKeys.includes(k))
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join('&');
}

/**
 * 🧰 Vollständige Pagination-Utility: DB + View-Integration
 * Beispiel:
 * const { page, limit, offset } = getPagination(req.query.page, 15);
 * const total = (await client.query('SELECT COUNT(*) FROM ...')).rows[0].count;
 * const pagination = buildPaginationMeta(total, page, limit);
 * const queryString = buildQueryString(req.query);
 */
module.exports = {
  getPagination,
  buildPaginationMeta,
  buildQueryString
};
