// 📁 src/infrastructure/audit/audit-read.service.js
// 🔎 Read-Only Zugriff auf audit_log (Core-DB)
// - Mandantenisoliert
// - Pagination gesichert
// - Kein Schreibzugriff
// - Kein Hash-Zugriff
// - Reporting geeignet

const corePool = require('../../core/database/corePool');

function sanitizePagination(limit, page) {
  const safeLimit = Math.min(Math.max(parseInt(limit, 10) || 50, 10), 100);
  const safePage = Math.max(parseInt(page, 10) || 1, 1);
  const offset = (safePage - 1) * safeLimit;
  return { safeLimit, offset };
}

async function getPaginatedAuditLogs({
  page = 1,
  limit = 50,
  filter = '',
  year = '',
  month = '',
  tenant_id,
  tenant_slug,
  isSuperadmin = false
}) {

  const { safeLimit, offset } = sanitizePagination(limit, page);

  const whereParts = ['1=1'];
  const params = [];

  if (!isSuperadmin) {
    if (!tenant_id && !tenant_slug) {
      throw new Error('Tenant-Information fehlt!');
    }

    if (tenant_id) {
      params.push(String(tenant_id));
      whereParts.push(`a.tenant_id = $${params.length}`);
    } else {
      params.push(tenant_slug);
      whereParts.push(`a.tenant_slug = $${params.length}`);
    }
  }

  if (filter) {
    params.push(`%${filter}%`);
    whereParts.push(`(
      a.action ILIKE $${params.length}
      OR a.description ILIKE $${params.length}
      OR a.ip_address ILIKE $${params.length}
      OR COALESCE(a.user_label,'') ILIKE $${params.length}
    )`);
  }

  if (year) {
    params.push(year);
    whereParts.push(`EXTRACT(YEAR FROM a.timestamp) = $${params.length}`);
  }

  if (month) {
    params.push(month);
    whereParts.push(`EXTRACT(MONTH FROM a.timestamp) = $${params.length}`);
  }

  const whereClause = whereParts.join(' AND ');

  const sql = `
SELECT 
  a.id,
  a.timestamp,
  a.tenant_slug,
  a.action,
  a.description,
  a.user_id,
  a.user_label,
  a.module,
  a.ip_address
    FROM audit_log a
    WHERE ${whereClause}
    ORDER BY a.timestamp DESC
    LIMIT $${params.length + 1}
    OFFSET $${params.length + 2};
  `;

  const countSql = `
    SELECT COUNT(*) AS total
    FROM audit_log a
    WHERE ${whereClause};
  `;

  const countRes = await corePool.query(countSql, params);
  const logsRes = await corePool.query(sql, [
    ...params,
    safeLimit,
    offset
  ]);

  return {
    total: parseInt(countRes.rows[0]?.total || 0, 10),
    logs: logsRes.rows
  };
}

async function getAvailableYears({
  tenant_id,
  tenant_slug,
  isSuperadmin = false
}) {

  const params = [];
  let where = '';

  if (!isSuperadmin) {
    if (tenant_id) {
      params.push(tenant_id);
      where = 'WHERE tenant_id = $1';
    } else if (tenant_slug) {
      params.push(tenant_slug);
      where = 'WHERE tenant_slug = $1';
    } else {
      throw new Error('Tenant-Information fehlt!');
    }
  }

  const sql = `
    SELECT DISTINCT EXTRACT(YEAR FROM timestamp)::int AS year
    FROM audit_log
    ${where}
    ORDER BY year DESC
  `;

  const res = await corePool.query(sql, params);
  return res.rows.map(r => r.year);
}

async function getAvailableActions({
  tenant_id,
  tenant_slug,
  isSuperadmin = false
}) {

  const params = [];
  let where = '';

  if (!isSuperadmin) {
    if (tenant_id) {
      params.push(tenant_id);
      where = 'WHERE tenant_id = $1';
    } else if (tenant_slug) {
      params.push(tenant_slug);
      where = 'WHERE tenant_slug = $1';
    } else {
      throw new Error('Tenant-Information fehlt!');
    }
  }

  const sql = `
    SELECT DISTINCT action
    FROM audit_log
    ${where ? `${where} AND` : 'WHERE'}
      action IS NOT NULL
      AND action <> ''
    ORDER BY action ASC
  `;

  const res = await corePool.query(sql, params);
  return res.rows.map(r => r.action);
}

module.exports = {
  getPaginatedAuditLogs,
  getAvailableYears,
  getAvailableActions
};