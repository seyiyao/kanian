'use strict';

const Permission = require('@tenant/models/permission.model');
const Role = require('@tenant/models/role.model');
const audit = require('@utils/audit/audit.helper');
const { isUUID } = require('@utils/type.utils');


// ======================================================
// KONFIGURATION
// ======================================================

// Nur diese Rollen dürfen überhaupt Permissions besitzen
const EDITABLE_SYSTEM_ROLES = [
  'employee',
  'lead',
  'expert',
  'management',
  'qm',
  'admin'
];


// ======================================================
// DRAWER LOAD
// ======================================================

exports.getRolePermissionsDrawer = async (req, res) => {

  try {

    const roleId = req.params.id;

    if (!isUUID(roleId)) {
      return res.status(400).send('Ungültige Rollen-ID');
    }

    const role = await Role.getById(
      req.pgClient,
      roleId
    );

    if (!role) {
      return res.status(404).send('Rolle nicht gefunden');
    }

    const roleName = role.name.toLowerCase();

    // 🔒 Nur Systemrollen
    if (!role.is_global) {
      return res.status(403).send('Positionsrollen dürfen keine Berechtigungen besitzen');
    }

    // 🔒 Nur definierte RBAC Rollen
    if (!EDITABLE_SYSTEM_ROLES.includes(roleName)) {
      return res.status(403).send('Diese Rolle ist nicht editierbar');
    }

    const permissions = await Permission.getForRole(
      req.pgClient,
      roleId
    );

    res.render(
      'partials/role-permissions-drawer',
      {
        layout: false,
        role,
        permissions,
        csrfToken: req.csrfToken()
      }
    );

  } catch (err) {

    console.error('Role permission drawer error:', err);

    res.status(500).send('Fehler beim Laden');

  }

};


// ======================================================
// UPDATE ROLE PERMISSIONS
// ======================================================

exports.updateRolePermissions = async (req, res) => {

  const roleId = req.params.id;
  const tenantUser = req.session.tenantUser;

  if (!isUUID(roleId)) {
    return res.status(400).send('Ungültige Rollen-ID');
  }

  try {

    // --------------------------------------------------
    // Rolle laden
    // --------------------------------------------------

    const role = await Role.getById(
      req.pgClient,
      roleId
    );

    if (!role) {
      return res.status(404).send('Rolle nicht gefunden');
    }

    const roleName = role.name.toLowerCase();

    // 🔒 Nur Systemrollen dürfen Permissions haben
    if (!role.is_global) {
      return res.status(403).send('Positionsrollen dürfen keine Berechtigungen besitzen');
    }

    // 🔒 Nur definierte RBAC Rollen editierbar
    if (!EDITABLE_SYSTEM_ROLES.includes(roleName)) {
      return res.status(403).send('Diese Rolle ist nicht editierbar');
    }

    // 🔒 Superadmin optional blockieren
    if (roleName === 'superadmin') {
      return res.status(403).send('Superadmin Rolle kann nicht verändert werden');
    }

    // --------------------------------------------------
    // Submitted Permissions normalisieren
    // --------------------------------------------------

    const submittedPermissions =
      Array.isArray(req.body.permissions)
        ? req.body.permissions
        : (req.body.permissions ? [req.body.permissions] : []);

    const allPermissions = await Permission.getForRole(
      req.pgClient,
      roleId
    );

    // --------------------------------------------------
    // 🔒 SECURITY: Admin Permissions blockieren
    // --------------------------------------------------

    if (roleName !== 'admin' && roleName !== 'superadmin') {

      for (const permId of submittedPermissions) {

        const perm = allPermissions.find(p => p.id === permId);

        if (perm && perm.key.startsWith('admin.')) {
          return res.status(403).send('Admin permissions cannot be assigned');
        }

      }

    }

    // --------------------------------------------------
    // Permissions synchronisieren
    // --------------------------------------------------

    for (const perm of allPermissions) {

      const shouldHave = submittedPermissions.includes(perm.id);

      if (shouldHave && !perm.assigned) {

        await Permission.assignToRole(
          req.pgClient,
          roleId,
          perm.id
        );

      }

      if (!shouldHave && perm.assigned) {

        await Permission.removeFromRole(
          req.pgClient,
          roleId,
          perm.id
        );

      }

    }

    // --------------------------------------------------
    // Audit
    // --------------------------------------------------

    await audit(
      tenantUser,
      tenantUser.tenant_id,
      req.tenantSlug,
      '🔐 Rollenrechte geändert',
      `role_id=${roleId}`,
      { ip: req.ip }
    );

    res.redirect('/admin/roles');

  } catch (err) {

    console.error('Update role permissions error:', err);

    res.status(500).send('Fehler beim Speichern');

  }

};