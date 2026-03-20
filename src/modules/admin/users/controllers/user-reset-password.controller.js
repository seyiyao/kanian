'use strict';

const bcrypt = require('bcrypt');

const User = require('@tenant/models/user-admin.model');
const PasswordHistory = require('@tenant/models/user-rotation.model');

const audit = require('@utils/audit/audit.helper');
const { EventType } = require('@shared/logging/event-types');


// ======================================================
// 🔐 DRAWER VIEW
// ======================================================

exports.getResetPasswordDrawer = async (req, res) => {

  const { id } = req.params;

  try {

    if (!req.pgClient) {
      return res.status(500).send('Tenant DB Client fehlt');
    }

    const target = await User.findActiveByIdAndTenant(
      req.pgClient,
      id,
      req.session.tenantUser.tenant_id
    );

    if (!target) {
      return res.status(404).send('Benutzer nicht gefunden');
    }

    res.render(
      'partials/user-reset-password-drawer',
      {
        layout: false,
        target,
        csrfToken: req.csrfToken()
      }
    );

  } catch (err) {

    console.error('Reset drawer error:', err);

    res.status(500).send('Fehler beim Laden');

  }

};


// ======================================================
// 🔐 RESET PASSWORD
// ======================================================

exports.resetPassword = async (req, res) => {

  const { user_id } = req.body;

  const client = req.pgClient;

  try {

    if (!client?.query) {
      throw new Error('Tenant DB Client fehlt');
    }

    const tenant = req.session.tenantUser;

    if (!tenant?.tenant_id) {
      throw new Error('Tenant Kontext fehlt');
    }

    // --------------------------------------------------
    // Benutzer prüfen
    // --------------------------------------------------

    const target = await User.findById(client, user_id);

    if (!target || target.deleted_at) {
      throw new Error('Benutzer nicht gefunden');
    }

    // --------------------------------------------------
    // Passwort generieren
    // --------------------------------------------------

    const newPassword = generatePassword();

    const hash = await bcrypt.hash(newPassword, 10);

    // --------------------------------------------------
    // Passwort speichern
    // --------------------------------------------------

    await User.updatePassword(
      client,
      user_id,
      hash
    );

    await User.setMustChangePassword(
      client,
      user_id
    );

    // --------------------------------------------------
// Passwort-Historie
// --------------------------------------------------

const tenantId = tenant.tenant_id;

await PasswordHistory.log(
  client,
  user_id,
  hash,
  tenantId,
  req.ip,
  req.headers['user-agent']
);

    // --------------------------------------------------
    // Audit Log
    // --------------------------------------------------

    await audit(
      tenant,
      tenant.tenant_id,
      tenant.tenant_slug,
      'USER_PASSWORD_RESET',
      `Passwort zurückgesetzt für Benutzer ${user_id}`,
      {
        event_type: EventType.PASSWORD_RESET,
        entity: 'user',
        entity_id: user_id,
        ip: req.ip
      }
    );

    // --------------------------------------------------
    // Session Message
    // --------------------------------------------------

    req.session.message = {
      type: 'success',
      text: `🔐 Neues Passwort: <code>${newPassword}</code>`
    };

  } catch (err) {

    console.error('Password reset error:', err);

    req.session.message = {
      type: 'error',
      text: 'Fehler beim Passwort Reset'
    };

  }

  req.session.save(() => res.redirect('/admin/users'));

};


// ======================================================
// 🔑 PASSWORD GENERATOR
// ======================================================

function generatePassword() {

  const chars =
    'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';

  return Array.from({ length: 10 }, () =>
    chars.charAt(Math.floor(Math.random() * chars.length))
  ).join('');

}