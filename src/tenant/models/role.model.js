const fs = require('fs');
const yaml = require('js-yaml');
const path = require('path');
const { validate: uuidValidate } = require('uuid');

const Role = {};

function isAdminRole(roleName = '') {
  return roleName.toLowerCase() === 'admin';
}

// 🔍 YAML-Beschreibungen laden
let permissionDescriptions = {};

try {

  const yamlPath = path.resolve(
    __dirname,
    '../../../docs/permissions.yaml'
  );

  const fileContents = fs.readFileSync(
    yamlPath,
    'utf8'
  );

  const parsed = yaml.load(fileContents);

  parsed.permissions.forEach(p => {
    permissionDescriptions[p.key] = p.description;
  });

} catch (e) {

  console.error(
    '⚠️ Konnte permissions.yaml nicht laden:',
    e
  );

}


// ======================================================
// GET ALL ROLES
// ======================================================

Role.getAll = async (
  pgClient,
  tenantId,
  includeDeleted = false
) => {

  if (!uuidValidate(tenantId)) {
    throw new Error('❌ tenant_id muss gültige UUID sein');
  }

  const sql = includeDeleted
    ? `
      SELECT 
        r.id,
        r.name,
        r.description,
        r.tenant_id,
        r.is_global,
        r.deleted_at,
        COUNT(DISTINCT rp.permission_id)::int AS permission_count
      FROM roles r
      LEFT JOIN role_permissions rp
        ON rp.role_id = r.id
      WHERE (r.tenant_id = $1 OR r.is_global = true)
      GROUP BY r.id
      ORDER BY r.is_global DESC, r.name
    `
    : `
      SELECT 
        r.id,
        r.name,
        r.description,
        r.tenant_id,
        r.is_global,
        r.deleted_at,
        COUNT(DISTINCT rp.permission_id)::int AS permission_count
      FROM roles r
      LEFT JOIN role_permissions rp
        ON rp.role_id = r.id
      WHERE r.deleted_at IS NULL
        AND (r.tenant_id = $1 OR r.is_global = true)
      GROUP BY r.id
      ORDER BY r.is_global DESC, r.name
    `;

  const res = await pgClient.query(
    sql,
    [tenantId]
  );

  return res.rows;
};


// ======================================================
// GET ROLE BY ID
// ======================================================

Role.getById = async (
  pgClient,
  roleId
) => {

  if (!uuidValidate(roleId)) {
    throw new Error('❌ roleId muss gültige UUID sein');
  }

  const res = await pgClient.query(
    'SELECT * FROM roles WHERE id = $1',
    [roleId]
  );

  return res.rows[0];
};


// ======================================================
// CREATE ROLE
// ======================================================

Role.create = async (
  pgClient,
  name,
  description,
  tenantId
) => {

  if (!uuidValidate(tenantId)) {
    throw new Error('❌ tenant_id muss gültige UUID sein');
  }

  const res = await pgClient.query(
    `
    INSERT INTO roles
      (name, description, tenant_id)
    VALUES
      ($1, $2, $3)
    RETURNING *
    `,
    [name, description, tenantId]
  );

  return res.rows[0];
};


// ======================================================
// SOFT DELETE
// ======================================================

Role.softDelete = async (
  pgClient,
  roleId
) => {

  if (!uuidValidate(roleId)) {
    throw new Error('❌ roleId muss gültige UUID sein');
  }

  const result = await pgClient.query(
    `
    UPDATE roles
    SET deleted_at = CURRENT_TIMESTAMP
    WHERE id = $1
      AND is_global = false
    `,
    [roleId]
  );

  if (result.rowCount === 0) {
    throw new Error(
      'Systemrollen können nicht gelöscht werden.'
    );
  }

};


// ======================================================
// RESTORE ROLE
// ======================================================

Role.restore = async (
  pgClient,
  roleId
) => {

  if (!uuidValidate(roleId)) {
    throw new Error('❌ roleId muss gültige UUID sein');
  }

  await pgClient.query(
    `
    UPDATE roles
    SET deleted_at = NULL
    WHERE id = $1
    `,
    [roleId]
  );

};


// ======================================================
// PERMISSIONS BY ROLE
// ======================================================

Role.getPermissionsByRole = async (
  pgClient,
  roleId
) => {

  if (!uuidValidate(roleId)) {
    throw new Error('❌ roleId muss gültige UUID sein');
  }

  const res = await pgClient.query(
    `
    SELECT p.*
    FROM permissions p
    JOIN role_permissions rp
      ON rp.permission_id = p.id
    WHERE rp.role_id = $1
    `,
    [roleId]
  );

  return res.rows;
};


// ======================================================
// SET PERMISSIONS FOR ROLE
// ======================================================

Role.setPermissionsForRole = async (
  pgClient,
  roleId,
  permissionIds
) => {

  if (!uuidValidate(roleId)) {
    throw new Error('❌ roleId muss gültige UUID sein');
  }

  const validIds =
    permissionIds.filter(uuidValidate);

  await pgClient.query(
    'DELETE FROM role_permissions WHERE role_id = $1',
    [roleId]
  );

  if (validIds.length === 0) return;

  const values =
    validIds
      .map((_, i) => `($1, $${i + 2})`)
      .join(',');

  await pgClient.query(
    `
    INSERT INTO role_permissions
      (role_id, permission_id)
    VALUES ${values}
    `,
    [roleId, ...validIds]
  );

};


// ======================================================
// PERMISSIONS WITH ASSIGNMENT
// ======================================================

Role.getPermissionsWithAssignment = async (
  pgClient,
  roleId
) => {

  if (!uuidValidate(roleId)) {
    throw new Error('❌ roleId muss gültige UUID sein');
  }

  const res = await pgClient.query(
    `
    SELECT
      p.*,
      CASE
        WHEN rp.permission_id IS NOT NULL
        THEN TRUE
        ELSE FALSE
      END AS assigned
    FROM permissions p
    LEFT JOIN role_permissions rp
      ON p.id = rp.permission_id
      AND rp.role_id = $1
    ORDER BY p.key
    `,
    [roleId]
  );

  return res.rows;
};


// ======================================================
// GROUPED PERMISSIONS
// ======================================================

Role.getGroupedPermissions = async (
  pgClient,
  roleId
) => {

  if (!uuidValidate(roleId)) {
    throw new Error('❌ roleId muss gültige UUID sein');
  }

  const res = await pgClient.query(
    `
    SELECT
      p.*,
      CASE
        WHEN rp.permission_id IS NOT NULL
        THEN TRUE
        ELSE FALSE
      END AS assigned
    FROM permissions p
    LEFT JOIN role_permissions rp
      ON p.id = rp.permission_id
      AND rp.role_id = $1
    ORDER BY p.key
    `,
    [roleId]
  );

  const grouped = {};

  res.rows.forEach(p => {

    const [group] = p.key.split('.');

    if (!p.description &&
        permissionDescriptions[p.key]) {

      p.description =
        permissionDescriptions[p.key];

    }

    if (!grouped[group]) {
      grouped[group] = [];
    }

    grouped[group].push(p);

  });

  return grouped;

};

// ======================================================
// GET POSITIONS ONLY (OHNE ADMIN)
// ======================================================

Role.getPositions = async (
  pgClient,
  tenantId
) => {

  if (!uuidValidate(tenantId)) {
    throw new Error('❌ tenant_id muss gültige UUID sein');
  }

  const res = await pgClient.query(
    `
    SELECT
      id,
      name,
      description
    FROM roles
    WHERE tenant_id = $1
      AND is_global = false
      AND deleted_at IS NULL
      AND LOWER(name) <> 'admin'
    ORDER BY name
    `,
    [tenantId]
  );

  return res.rows;

};

module.exports = Role;