'use strict';

const mapping = require('../../../config/role-mapping');

async function resolveTargetRole(roleId, client, userId) {

  const roleRes = await client.query(`
    SELECT r.name
    FROM roles r
    JOIN users u
      ON u.role_id = r.id
    WHERE u.id = $1
    LIMIT 1
  `, [userId]);

  const roleName = roleRes.rows[0]?.name || '';

  // 🔐 Admin bleibt Admin
  if (['Admin', 'tenant_admin'].includes(roleName)) {
    return 'admin';
  }

  // 🟢 QMB
  if (mapping.qm.includes(roleName)) {
    return 'qm';
  }

  // 🟡 Experten
  if (mapping.expert.includes(roleName)) {
    return 'expert';
  }

  // 🔵 Management
  if (mapping.management.includes(roleName)) {
    return 'management';
  }

  // 🟣 Lead
  if (mapping.lead.includes(roleName)) {
    return 'lead';
  }

  // ⚪ Default
  return 'employee';

}

module.exports = { resolveTargetRole };