'use strict';

const bcrypt = require('bcrypt');
const { logAudit } = require('@infrastructure/audit/audit-client');
const validator = require('validator');
const { validationResult } = require('express-validator');

const { flashErrorAndRedirect, flashSuccessAndRedirect } = require('@utils/flash');
const { EventType } = require('@shared/logging/event-types');

/* 🔐 Passwort-Sicherheitsprüfung */
function isStrongPassword(password) {
  return (
    typeof password === 'string' &&
    password.length >= 10 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /\d/.test(password) &&
    /[^A-Za-z0-9]/.test(password)
  );
}

/* 👤 Profil anzeigen */
exports.showProfile = (req, res) => {

  const user = req.session?.tenantUser;
  if (!user) return res.redirect('/auth/login');

  const MAX_DAYS = 120;
  let daysLeft = null;

  if (user?.last_pw_change) {
    const last = new Date(user.last_pw_change);
    const now = new Date();
    const diff = MAX_DAYS - Math.floor((now - last) / (1000 * 60 * 60 * 24));
    daysLeft = diff >= 0 ? diff : 0;
  }

  res.render('profile', {
    layout: 'layout',
    title: 'Profil – Kanian',
    bodyClass: 'profile-page',
    user,
    daysLeft,
    csrfToken: req.csrfToken()
  });

};

/* ✏️ Profil aktualisieren */
exports.updateProfile = async (req, res) => {

  const sessionUser = req.session?.tenantUser;
  if (!sessionUser) return res.redirect('/auth/login');

  const client = req.pgClient;
  const slug = req.tenantSlug;

  let { name, email } = req.body;

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return flashErrorAndRedirect(req, res, '❌ Fehler beim Speichern.', '/profil');
  }

  name = validator.escape(name.trim());
  email = validator.normalizeEmail(email.trim());

  try {

    await client.query(
      'UPDATE users SET name = $1, email = $2, updated_at = NOW() WHERE id = $3',
      [name, email, sessionUser.id]
    );

    sessionUser.name = name;
    sessionUser.email = email;

    await logAudit({
      action: 'PROFILE_UPDATE',
      description: 'Profil aktualisiert',
      event_type: EventType.PROFILE_UPDATE,
      user: {
        id: sessionUser.id,
        tenantSlug: slug,
        name,
        email
      },
      tenantSlug: slug,
      ip: req.ip,
      pgClient: client
    });

    return flashSuccessAndRedirect(req, res, '✅ Profil erfolgreich aktualisiert!', '/profil');

  } catch (err) {

    console.error('❌ Fehler beim Profil-Update:', err);

    return flashErrorAndRedirect(req, res, '❌ Fehler beim Speichern.', '/profil');

  }

};

/* 🔒 Passwort ändern */
exports.changePassword = async (req, res) => {

  const sessionUser = req.session?.tenantUser;
  if (!sessionUser) return res.redirect('/auth/login');

  const client = req.pgClient;
  const slug = req.tenantSlug;

  const { currentPassword, newPassword } = req.body;

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return flashErrorAndRedirect(req, res, '❌ Fehler beim Speichern.', '/profil');
  }

  if (!isStrongPassword(newPassword)) {
    return flashErrorAndRedirect(
      req,
      res,
      '❌ Passwort erfüllt nicht die Sicherheitsanforderungen.',
      '/profil'
    );
  }

  try {

    const result = await client.query(
      'SELECT password FROM users WHERE id = $1',
      [sessionUser.id]
    );

    const dbUser = result.rows[0];

    if (!dbUser) {
      return flashErrorAndRedirect(req, res, '❌ Benutzer nicht gefunden.', '/profil');
    }

    const match = await bcrypt.compare(currentPassword, dbUser.password);

    if (!match) {

      await logAudit({
        action: 'PASSWORD_CHANGE_FAILED',
        event_type: EventType.PASSWORD_CHANGE_FAILED,
        tenantSlug: slug,
        ip: req.ip,
        pgClient: client
      });

      return flashErrorAndRedirect(req, res, '❌ Aktuelles Passwort ist falsch.', '/profil');
    }

    const hashed = await bcrypt.hash(newPassword, 10);

    await client.query(
      `UPDATE users
       SET password = $1,
           last_pw_change = NOW(),
           updated_at = NOW()
       WHERE id = $2`,
      [hashed, sessionUser.id]
    );

    sessionUser.last_pw_change = new Date();

    await logAudit({
      action: 'PASSWORD_CHANGE_SUCCESS',
      event_type: EventType.PASSWORD_CHANGE_SUCCESS,
      tenantSlug: slug,
      ip: req.ip,
      pgClient: client
    });

    return flashSuccessAndRedirect(req, res, '✅ Passwort erfolgreich geändert!', '/profil');

  } catch (err) {

    console.error('❌ Fehler beim Passwortwechsel:', err);

    return flashErrorAndRedirect(
      req,
      res,
      '❌ Passwort konnte nicht geändert werden.',
      '/profil'
    );

  }

};