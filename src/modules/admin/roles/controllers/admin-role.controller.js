const RoleModel = require('@tenant/models/role.model');
const UserModel = require('@tenant/models/user-admin.model');
const { generateCSV } = require('../../../../utils/csvGenerator');
const { validate: uuidValidate } = require('uuid');
const { logAudit } = require('@infrastructure/audit/audit-client');
const { mapSecurityViolation } = require('../../../../utils/dbErrorHelper');

/* ================================
   📋 Rollenübersicht
================================ */
exports.list = async (req, res) => {
  const pgClient = req.pgClient;
  const sessionUser = req.session?.tenantUser;

  try {
    const tenantId = sessionUser?.tenant_id;

    if (!tenantId || !uuidValidate(tenantId)) {
      return res.status(400).render('error', {
        title: 'Fehler',
        errorMessage: 'Kein gültiger Tenant gefunden.',
        errorCode: 400
      });
    }

    const [roles, users] = await Promise.all([
      RoleModel.getAll(pgClient, tenantId),
      UserModel.getAll(pgClient, tenantId)
    ]);

    const systemRoles = roles.filter(r => r.is_global && !r.deleted_at);

    await logAudit({
      user: sessionUser,
      tenant_id: tenantId,
      tenantSlug: req.tenantSlug,
      action: '📋 Rollenübersicht geladen',
      module: 'Roles',
      ip: req.ip,
      url: req.originalUrl,
      description: `Systemrollen: ${systemRoles.length}`
    });

    res.render('admin-roles', {
      layout: 'admin-layout',
      rolesActive: systemRoles,
      users,
      message: req.session.message,
      csrfToken: req.csrfToken()
    });

    delete req.session.message;

  } catch (err) {
    console.error('❌ Fehler bei Rollenübersicht:', err);
    res.status(500).render('error', {
      title: 'Fehler',
      errorMessage: 'Rollenübersicht konnte nicht geladen werden.',
      errorCode: 500
    });
  }
};

/* ================================
   ❌ Rollen-Erstellung deaktiviert
================================ */
exports.create = async (req, res) => {
  return res.status(403).render('error', {
    title: 'Nicht erlaubt',
    errorMessage: 'Rollen sind systemdefiniert und können nicht erstellt werden.',
    errorCode: 403
  });
};

/* ================================
   👤 Rolle zuweisen
================================ */
exports.assign = async (req, res) => {
  const pgClient = req.pgClient;
  const sessionUser = req.session.tenantUser;
  const { userId, roleId } = req.body;

  try {
    if (!uuidValidate(userId) || !uuidValidate(roleId)) {
      req.session.message = { type: 'error', text: '❌ Ungültige UUID' };
      return res.redirect('/admin/roles');
    }

    const tenantId = sessionUser?.tenant_id;

    const targetUser = await UserModel.findById(pgClient, userId);

    if (!targetUser || String(targetUser.tenant_id) !== String(tenantId)) {
      req.session.message = {
        type: 'error',
        text: '⚠️ Ungültiger Nutzer für diesen Mandanten'
      };
      return res.redirect('/admin/roles');
    }

    const roleData = await RoleModel.getById(pgClient, roleId);

    if (!roleData || !roleData.is_global) {
      throw new Error('Nur Systemrollen dürfen zugewiesen werden.');
    }

    await UserModel.setRole(pgClient, userId, roleId);

    await logAudit({
      user: sessionUser,
      tenant_id: tenantId,
      tenantSlug: req.tenantSlug,
      action: '👤 Rolle gesetzt',
      module: 'Roles',
      ip: req.ip,
      url: req.originalUrl,
      metadata: { userId, roleId }
    });

    req.session.message = { type: 'success', text: '✅ Rolle gesetzt' };

  } catch (err) {
    console.error('❌ Fehler bei Rollensetzung:', err);
    req.session.message = {
      type: 'error',
      text: err.message || '❌ Rolle konnte nicht gesetzt werden'
    };
  }

  res.redirect('/admin/roles');
};

/* ================================
   ❌ Delete deaktiviert
================================ */
exports.softDelete = async (req, res) => {
  return res.status(403).render('error', {
    title: 'Nicht erlaubt',
    errorMessage: 'Systemrollen können nicht gelöscht werden.',
    errorCode: 403
  });
};

/* ================================
   ❌ Restore deaktiviert
================================ */
exports.restore = async (req, res) => {
  return res.status(403).render('error', {
    title: 'Nicht erlaubt',
    errorMessage: 'Systemrollen können nicht wiederhergestellt werden.',
    errorCode: 403
  });
};

/* ================================
   🔍 Berechtigungen anzeigen
================================ */
exports.showPermissions = async (req, res) => {
  const pgClient = req.pgClient;
  const roleId = req.params.id;

  if (!uuidValidate(roleId)) {
    return res.status(400).send('❌ Ungültige UUID');
  }

  try {
    const groupedPermissions =
      await RoleModel.getGroupedPermissions(pgClient, roleId);

    res.render('admin-role-permissions', {
      layout: 'admin-layout',
      roleId,
      groupedPermissions,
      csrfToken: req.csrfToken()
    });

  } catch (err) {
    console.error('❌ Fehler beim Laden der Berechtigungen:', err);
    res.status(500).send('Fehler beim Laden der Berechtigungen');
  }
};

/* ================================
   💾 Berechtigungen speichern
================================ */
exports.savePermissions = async (req, res) => {
  const pgClient = req.pgClient;
  const { roleId, permissionIds } = req.body;

  if (!uuidValidate(roleId)) {
    req.session.message = { type: 'error', text: '❌ Ungültige UUID' };
    return res.redirect('/admin/roles');
  }

  const ids = Array.isArray(permissionIds)
    ? permissionIds.filter(uuidValidate)
    : [permissionIds].filter(uuidValidate);

  try {
    const before = await RoleModel.getPermissionsByRole(pgClient, roleId);
    await RoleModel.setPermissionsForRole(pgClient, roleId, ids);
    const after = await RoleModel.getPermissionsByRole(pgClient, roleId);

    const added = after
      .filter(p => !before.some(b => b.id === p.id))
      .map(p => p.key);

    const removed = before
      .filter(p => !after.some(a => a.id === p.id))
      .map(p => p.key);

    await logAudit({
      user: req.session.tenantUser,
      tenant_id: req.session.tenantUser?.tenant_id,
      tenantSlug: req.tenantSlug,
      action: '✏️ Berechtigungen geändert',
      module: 'Roles',
      ip: req.ip,
      url: req.originalUrl,
      metadata: { roleId, added, removed }
    });

    req.session.message = {
      type: 'success',
      text: '✅ Berechtigungen gespeichert'
    };

  } catch (err) {
    console.error('❌ Fehler beim Speichern:', err.message);
    const securityMsg = mapSecurityViolation(err);

    req.session.message = securityMsg || {
      type: 'error',
      text: '❌ Berechtigungen konnten nicht gespeichert werden.'
    };
  }

  res.redirect('/admin/roles');
};

/* ================================
   📤 Export
================================ */
exports.exportRoles = async (req, res) => {
  const pgClient = req.pgClient;
  const tenantId = req.session.tenantUser?.tenant_id;

  if (!uuidValidate(tenantId)) {
    return res.status(400).send('❌ Ungültige tenant_id UUID');
  }

  try {
    const roles = await RoleModel.getAll(pgClient, tenantId, true);
    const systemRoles = roles.filter(r => r.is_global);

    const csvData = [];

    for (const role of systemRoles) {
      const perms = await RoleModel.getPermissionsByRole(pgClient, role.id);

      if (!perms.length) {
        csvData.push({
          Rolle: role.name,
          Berechtigung: '-',
          Beschreibung: ''
        });
      } else {
        perms.forEach(p => {
          csvData.push({
            Rolle: role.name,
            Berechtigung: p.key,
            Beschreibung: p.description || ''
          });
        });
      }
    }

    const csv = generateCSV(csvData);
    const filename = `rollenrechte_${new Date().toISOString().split('T')[0]}.csv`;

    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');

    await logAudit({
      user: req.session.tenantUser,
      tenant_id: tenantId,
      tenantSlug: req.tenantSlug,
      action: '📤 Rollen exportiert',
      module: 'Roles',
      ip: req.ip,
      url: req.originalUrl
    });

    res.send(csv);

  } catch (err) {
    console.error('❌ Fehler beim Exportieren:', err);
    res.status(500).send('❌ Fehler beim Exportieren der Rollen');
  }
};