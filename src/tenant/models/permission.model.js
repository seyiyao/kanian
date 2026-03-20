// src/tenant/models/permission.model.js
const { isUUID } = require('../../utils/type.utils');

const Permission = {};

// 🔍 Alle globalen Berechtigungen (optional mit Soft-Delete)
Permission.getAll = async (pgClient, includeDeleted = false) => {
  const sql = includeDeleted
    ? 'SELECT * FROM permissions ORDER BY key COLLATE "C"'
    : 'SELECT * FROM permissions WHERE deleted_at IS NULL ORDER BY key COLLATE "C"';
  const res = await pgClient.query(sql);
  return res.rows;
};

// 🔍 Mandantenspezifisch oder global (inkl. optional Soft-Delete)
Permission.getAllByTenant = async (pgClient, tenantId, includeDeleted = false) => {
  const safeTenantId = isUUID(tenantId) ? tenantId : null;
  const sql = includeDeleted
    ? `
      SELECT * FROM permissions
      WHERE ($1::uuid IS NULL OR tenant_id = $1)
         OR tenant_id IS NULL
      ORDER BY key COLLATE "C"
    `
    : `
      SELECT * FROM permissions
      WHERE deleted_at IS NULL
        AND ( ($1::uuid IS NULL OR tenant_id = $1)
              OR tenant_id IS NULL )
      ORDER BY key COLLATE "C"
    `;
  const res = await pgClient.query(sql, [safeTenantId]);
  return res.rows;
};

Permission.create = async (pgClient, key, label, tenantId) => {
  const safeTenantId = isUUID(tenantId) ? tenantId : null;

  const res = await pgClient.query(
    `
    INSERT INTO permissions (key, label, tenant_id, is_system)
    VALUES ($1, $2, $3, false)
    RETURNING *
    `,
    [key, label, safeTenantId]
  );

  return res.rows[0];
};


Permission.softDelete = async (pgClient, id) => {
  if (!isUUID(id)) throw new Error('Ungültige Permission-ID (keine UUID)');

  const result = await pgClient.query(
    `
    UPDATE permissions
    SET deleted_at = CURRENT_TIMESTAMP
    WHERE id = $1
      AND is_system = false
    `,
    [id]
  );

  if (result.rowCount === 0) {
    throw new Error('Systemberechtigungen können nicht gelöscht werden.');
  }
};

Permission.restore = async (pgClient, id) => {
  if (!isUUID(id)) throw new Error('Ungültige Permission-ID (keine UUID)');

  const result = await pgClient.query(
    `
    UPDATE permissions
    SET deleted_at = NULL
    WHERE id = $1
      AND is_system = false
    `,
    [id]
  );

  if (result.rowCount === 0) {
    throw new Error('Systemberechtigungen können nicht wiederhergestellt werden.');
  }
};


// 🔎 Einzelne Permission
Permission.getById = async (pgClient, id) => {
  if (!isUUID(id)) throw new Error('Ungültige Permission-ID (keine UUID)');
  const res = await pgClient.query('SELECT * FROM permissions WHERE id = $1', [id]);
  return res.rows[0];
};

Permission.getByKey = async (pgClient, key) => {
  const res = await pgClient.query('SELECT * FROM permissions WHERE key = $1', [key]);
  return res.rows[0];
};

// 🔐 Rolle zuweisen
Permission.assignToRole = async (pgClient, roleId, permissionId) => {
  if (!isUUID(roleId) || !isUUID(permissionId)) throw new Error('Ungültige UUID in assignToRole');
  await pgClient.query(
    `INSERT INTO role_permissions (role_id, permission_id)
     VALUES ($1, $2)
     ON CONFLICT DO NOTHING`,
    [roleId, permissionId]
  );
};

// ❌ Von Rolle entfernen
Permission.removeFromRole = async (pgClient, roleId, permissionId) => {
  if (!isUUID(roleId) || !isUUID(permissionId)) throw new Error('Ungültige UUID in removeFromRole');
  await pgClient.query(
    'DELETE FROM role_permissions WHERE role_id = $1 AND permission_id = $2',
    [roleId, permissionId]
  );
};

// 📋 Berechtigungen einer Rolle inkl. Status
Permission.getForRole = async (pgClient, roleId) => {
  if (!isUUID(roleId)) throw new Error('Ungültige UUID in getForRole');
  const sql = `
    SELECT p.*,
           CASE WHEN rp.permission_id IS NOT NULL THEN true ELSE false END AS assigned
    FROM permissions p
    LEFT JOIN role_permissions rp ON rp.permission_id = p.id AND rp.role_id = $1
    WHERE p.deleted_at IS NULL
    ORDER BY p.key
  `;
  const res = await pgClient.query(sql, [roleId]);
  return res.rows;
};

// 🔁 Permissions aus mehreren Rollen
Permission.getByRoleIds = async (pgClient, roleIds) => {
  if (!Array.isArray(roleIds) || roleIds.some(id => !isUUID(id))) {
    throw new Error('Ungültige UUID-Liste in getByRoleIds');
  }
  if (!roleIds.length) return [];
  const placeholders = roleIds.map((_, i) => `$${i + 1}`).join(', ');
  const sql = `
    SELECT DISTINCT p.*
    FROM permissions p
    JOIN role_permissions rp ON rp.permission_id = p.id
    WHERE rp.role_id IN (${placeholders})
      AND p.deleted_at IS NULL
  `;
  const res = await pgClient.query(sql, roleIds);
  return res.rows;
};

// 🧠 Aktive Berechtigungen eines Users
Permission.getByUser = async (pgClient, userId) => {
  if (!isUUID(userId)) throw new Error('Ungültige UUID in getByUser');

  const sql = `
    -- Rollenrechte (SINGLE ROLE)
    SELECT DISTINCT p.key
    FROM users u
    JOIN role_permissions rp ON rp.role_id = u.role_id
    JOIN permissions p ON p.id = rp.permission_id
    WHERE u.id = $1
      AND p.deleted_at IS NULL

    UNION

    -- Zusatzrechte direkt am User
    SELECT DISTINCT p.key
    FROM permissions p
    JOIN user_permissions up ON up.permission_id = p.id
    WHERE up.user_id = $1
      AND p.deleted_at IS NULL
  `;

  const res = await pgClient.query(sql, [userId]);
  return res.rows.map(r => r.key);
};


// ➕ Direkt zu User
Permission.assignToUser = async (pgClient, userId, permissionId) => {
  if (!isUUID(userId) || !isUUID(permissionId)) throw new Error('Ungültige UUID in assignToUser');
  await pgClient.query(
    `INSERT INTO user_permissions (user_id, permission_id)
     VALUES ($1, $2)
     ON CONFLICT DO NOTHING`,
    [userId, permissionId]
  );
};

// ❌ Direkt vom User entfernen
Permission.removeFromUser = async (pgClient, userId, permissionId) => {
  if (!isUUID(userId) || !isUUID(permissionId)) throw new Error('Ungültige UUID in removeFromUser');
  await pgClient.query(
    'DELETE FROM user_permissions WHERE user_id = $1 AND permission_id = $2',
    [userId, permissionId]
  );
};

module.exports = Permission;
