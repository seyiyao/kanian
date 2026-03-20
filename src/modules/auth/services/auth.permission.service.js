'use strict';

async function loadPermissions(client, userId) {

  const result = await client.query(`

    /* -------------------------------------------------
       SYSTEM ROLE PERMISSIONS
       Quelle: users.system_role
    ------------------------------------------------- */

    SELECT DISTINCT p.key
    FROM users u
    JOIN roles r
      ON lower(r.name) = lower(u.system_role)
    JOIN role_permissions rp
      ON rp.role_id = r.id
    JOIN permissions p
      ON p.id = rp.permission_id
    WHERE u.id = $1
      AND p.deleted_at IS NULL

    UNION

    /* -------------------------------------------------
       INDIVIDUELLE USER PERMISSIONS
    ------------------------------------------------- */

    SELECT DISTINCT p.key
    FROM permissions p
    JOIN user_permissions up
      ON up.permission_id = p.id
    WHERE up.user_id = $1
      AND p.deleted_at IS NULL

  `, [userId]);

  let permissions = result.rows.map(r => r.key);

  /* -------------------------------------------------
     ADMIN SAFETY
  ------------------------------------------------- */

  if (permissions.includes('ALL')) {
    permissions = ['ALL'];
  }

  return permissions;

}

module.exports = { loadPermissions };