// src/tenant/models/user-admin.model.js
const { validate: uuidValidate } = require('uuid');
const User = {};

/**
 * ======================================================
 * ✅ USER CREATE
 * ======================================================
 */
User.create = async (pgClient, { name, email, password, must_change_pw, tenant_id, role_id, system_role }) => {
  if (!uuidValidate(tenant_id)) throw new Error('❌ tenant_id muss gültige UUID sein');
  if (!uuidValidate(role_id)) throw new Error('❌ role_id muss gültige UUID sein');

  const res = await pgClient.query(
    `INSERT INTO users (
        name,
        email,
        password,
        must_change_pw,
        tenant_id,
        role_id,
        system_role
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id`,
    [name, email, password, must_change_pw, tenant_id, role_id, system_role]
  );

  return res.rows[0]?.id;
};

/**
 * ======================================================
 * 📋 ALLE AKTIVEN USER (OHNE ROLLE)
 * ======================================================
 */
User.getAll = async (pgClient, tenant_id) => {
  if (!uuidValidate(tenant_id)) throw new Error('❌ tenant_id muss gültige UUID sein');

  const res = await pgClient.query(
    `SELECT id, name, email, system_role
FROM users
WHERE tenant_id = $1
  AND deleted_at IS NULL
  AND system_role <> 'admin'
ORDER BY name ASC`,
    [tenant_id]
  );

  return res.rows;
};

/**
 * ======================================================
 * 📋 USER + EINDEUTIGE ROLLE
 * ======================================================
 */
User.getAllWithRoles = async (pgClient, tenant_id) => {

  if (!uuidValidate(tenant_id)) {
    throw new Error('❌ tenant_id muss gültige UUID sein');
  }

  const res = await pgClient.query(
    `
    SELECT
      u.id,
      u.name,
      u.email,
      u.system_role,
      r.id   AS role_id,
      r.name AS role_name
    FROM users u
    JOIN roles r
      ON r.id = u.role_id
    WHERE
      u.tenant_id = $1
      AND u.deleted_at IS NULL
      AND u.system_role <> 'admin'
    ORDER BY
      u.name ASC
    `,
    [tenant_id]
  );

  return res.rows;

};

/**
 * ======================================================
 * 🔍 USER (MANDANTENBASIERT)
 * ======================================================
 */
User.findActiveByIdAndTenant = async (pgClient, id, tenant_id) => {
  if (!uuidValidate(id) || !uuidValidate(tenant_id)) {
    throw new Error('❌ Ungültige UUID');
  }

  const res = await pgClient.query(
    `SELECT id, name, email, tenant_id, role_id, system_role
     FROM users
     WHERE id = $1
       AND tenant_id = $2
       AND deleted_at IS NULL`,
    [id, tenant_id]
  );

  return res.rows[0] || null;
};

/**
 * ======================================================
 * 🔍 USER GLOBAL
 * ======================================================
 */
User.findById = async (pgClient, id) => {
  if (!uuidValidate(id)) throw new Error('❌ Ungültige Benutzer-ID');

  const res = await pgClient.query(
    `SELECT id, name, email, tenant_id, role_id, system_role, deleted_at
     FROM users
     WHERE id = $1`,
    [id]
  );

  return res.rows[0] || null;
};

/**
 * ======================================================
 * 🔄 EINDEUTIGE ROLLE SETZEN
 * ======================================================
 */
User.setRole = async (pgClient, userId, roleId, systemRole) => {

  if (!uuidValidate(userId))
    throw new Error('❌ Ungültige Benutzer-ID');

  if (!uuidValidate(roleId))
    throw new Error('❌ Ungültige role_id');

  await pgClient.query(
    `UPDATE users
     SET role_id = $1,
         system_role = $2,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $3`,
    [roleId, systemRole, userId]
  );
};

/**
 * ======================================================
 * 🔍 ROLLE DES USERS
 * ======================================================
 */
User.getRole = async (pgClient, userId) => {
  if (!uuidValidate(userId)) throw new Error('❌ Ungültige Benutzer-ID');

  const res = await pgClient.query(
    `SELECT r.*
     FROM users u
     JOIN roles r ON r.id = u.role_id
     WHERE u.id = $1`,
    [userId]
  );

  return res.rows[0] || null;
};

/**
 * ======================================================
 * 🔐 PASSWORT
 * ======================================================
 */
User.updatePassword = async (pgClient, id, hash) => {
  if (!uuidValidate(id)) throw new Error('❌ Ungültige Benutzer-ID');

  await pgClient.query(
    `UPDATE users
     SET password = $1,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $2`,
    [hash, id]
  );
};

User.setMustChangePassword = async (pgClient, id) => {
  if (!uuidValidate(id)) throw new Error('❌ Ungültige Benutzer-ID');

  await pgClient.query(
    `UPDATE users
     SET must_change_pw = TRUE,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $1`,
    [id]
  );
};

/**
 * ======================================================
 * ⚠️ DSGVO SOFT DELETE
 * ======================================================
 */
User.pseudonymize = async (pgClient, id) => {
  if (!uuidValidate(id)) throw new Error('❌ Ungültige Benutzer-ID');

  await pgClient.query(
    `UPDATE users
     SET name = 'Gelöschter Benutzer',
         email = CONCAT(
           'deleted_',
           substr(md5(id::text), 1, 12),
           '@example.com'
         ),
         password = NULL,
         must_change_pw = FALSE,
         deleted_at = CURRENT_TIMESTAMP,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $1`,
    [id]
  );
};

/**
 * ======================================================
 * ✏️ USERDATEN
 * ======================================================
 */
User.updateUser = async (pgClient, id, { name, email }) => {
  if (!uuidValidate(id)) throw new Error('❌ Ungültige Benutzer-ID');

  await pgClient.query(
    `UPDATE users
     SET name = $1,
         email = $2,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $3`,
    [name, email, id]
  );
};

/**
 * ======================================================
 * ❓ EMAIL EXISTIERT
 * ======================================================
 */
User.existsByEmail = async (pgClient, email, tenant_id) => {
  if (!uuidValidate(tenant_id)) throw new Error('❌ tenant_id muss gültige UUID sein');

  const res = await pgClient.query(
    `SELECT 1
     FROM users
     WHERE email = $1
       AND tenant_id = $2
       AND deleted_at IS NULL`,
    [email, tenant_id]
  );

  return res.rowCount > 0;
};

/**
 * ======================================================
 * 👥 TEAM
 * ======================================================
 */
User.getByTeam = async (pgClient, teamId) => {
  if (!uuidValidate(teamId)) {
    throw new Error('❌ teamId muss gültige UUID sein');
  }

  const res = await pgClient.query(
    `SELECT u.id, u.name, u.email
     FROM user_teams ut
     JOIN users u ON u.id = ut.user_id
     WHERE ut.team_id = $1
       AND u.deleted_at IS NULL
     ORDER BY u.name ASC`,
    [teamId]
  );

  return res.rows;
};

module.exports = User;