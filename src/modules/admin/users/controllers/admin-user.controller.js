'use strict';

const bcrypt = require('bcrypt');
const User = require('@tenant/models/user-admin.model');
const PasswordHistory = require('@tenant/models/user-rotation.model');
const Role = require('@tenant/models/role.model');
const { notifyAdmin } = require('@tenant/mailer/securityMailer');
const audit = require('@utils/audit/audit.helper');

// ======================================================
// REST DELETE USER
// ======================================================

exports.deleteUserAPI = async (req, res) => {

  const { id } = req.params;

  const tenantUser = req.session?.tenantUser;

  if (!tenantUser) {
    return res.status(403).json({ error: 'Tenant Kontext fehlt.' });
  }

  if (id === tenantUser.id) {
    return res.status(400).json({
      error: 'Eigene Benutzer-ID darf nicht gelöscht werden.'
    });
  }

  try {

    const target = await User.findById(req.pgClient, id);

    if (!target) {
      return res.status(404).json({ error: 'Benutzer nicht gefunden.' });
    }

    await User.pseudonymize(req.pgClient, id);

    await notifyAdmin(
      '🗑️ Nutzer gelöscht',
      `Admin ${tenantUser.email} löschte ${target.email}`
    );

    await audit(
      tenantUser,
      tenantUser.tenant_id,
      tenantUser.tenant_slug,
      'USER_DELETE',
      `REST Delete: ${target.email}`,
      {
        event_type: 'USER_ADMIN',
        ip: req.ip,
        metadata: {
          target_user: target.email
        }
      },
      req.originalUrl,
      'AdminUsers'
    );

    res.json({ success: true });

  } catch (err) {

    console.error('❌ Fehler bei API-Löschung:', err);

    res.status(500).json({ error: 'Fehler beim Löschen.' });

  }

};


// ======================================================
// SECURITY CENTER
// ======================================================

exports.securityCenter = async (req, res) => {

  try {

    const tenantUser = req.session?.tenantUser;

    if (!tenantUser?.tenant_id) {
      return res.status(403).send('Tenant Kontext fehlt');
    }

    const users = await User.getAll(
      req.pgClient,
      tenantUser.tenant_id
    );

    const historyByUser = {};

    for (const u of users) {

      historyByUser[u.id] =
        await PasswordHistory.getRecentHashes(u.id, 3) || [];

    }

    res.render('admin-security', {
      user: tenantUser,
      users,
      history: historyByUser,
      rules: getPasswordRules()
    });

  } catch (err) {

    console.error('❌ Fehler im Sicherheitscenter:', err);

    res.status(500).send('Fehler beim Laden der Sicherheitsdaten.');

  }

};


// ======================================================
// PASSWORD RULES
// ======================================================

function getPasswordRules() {

  return [
    '✅ Mind. 8 Zeichen',
    '✅ Groß- und Kleinbuchstaben',
    '✅ Mind. 1 Ziffer',
    '✅ Kein Passwort der letzten 3',
    '🔁 Passwortgültigkeit: 120 Tage',
    '❌ Keine Wiederverwendung innerhalb 90 Tagen'
  ];

}


// ======================================================
// EDIT ROLE FORM
// ======================================================

exports.showEditRolesForm = async (req, res) => {

  const { id } = req.params;

  try {

    const tenantUser = req.session?.tenantUser;

    const target = await User.findActiveByIdAndTenant(
      req.pgClient,
      id,
      tenantUser.tenant_id
    );

    if (!target) {
      return res.status(404).send('Benutzer nicht gefunden.');
    }

    const roles = await Role.getPositions(
      req.pgClient,
      tenantUser.tenant_id
    );

    res.render('admin-user-role-edit', {
      layout: 'admin-layout',
      user: tenantUser,
      target,
      roles,
      currentRoleId: target.role_id,
      message: null
    });

  } catch (err) {

    console.error(err);

    res.status(500).send('Fehler beim Laden.');

  }

};


// ======================================================
// GET USER API
// ======================================================

exports.getUserById = async (req, res) => {

  const { id } = req.params;

  try {

    const target = await User.findById(req.pgClient, id);

    if (!target || target.deleted_at) {
      return res.status(404).json({ error: 'Benutzer nicht gefunden.' });
    }

    res.json({
      id: target.id,
      name: target.name,
      email: target.email,
      roleId: target.role_id
    });

  } catch (err) {

    console.error(err);

    res.status(500).json({ error: 'Interner Fehler.' });

  }

};