// 📁 src/core/tenant/settings.js
const { adminPool } = require('./tenants');

async function getTenantSetting(slug, key) {
  const res = await adminPool.query(
    `SELECT settings->>$2 AS value
     FROM tenants
     WHERE slug = $1 AND is_active = true`,
    [slug, key]
  );
  return res.rows[0]?.value || null;
}

module.exports = { getTenantSetting };
