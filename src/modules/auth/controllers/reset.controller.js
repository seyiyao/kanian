'use strict';

const crypto = require('crypto');
const bcrypt = require('bcrypt');

const { sendPasswordReset } = require('@tenant/mailer/securityMailer');
const { logAudit } = require('@infrastructure/audit/audit-client');
const { EventType } = require('@shared/logging/event-types');

const {
  flashSuccessAndRedirect,
  flashErrorAndRedirect
} = require('@utils/flash');

/* 📄 Formular anzeigen */
exports.showRequestForm = (req, res) => {

  res.render('reset-request', {
    layout: 'layout',
    title: 'Passwort zurücksetzen – Kanian',
    bodyClass: 'auth-page',
    csrfToken: req.csrfToken()
  });

};

/* 📧 Reset-Mail senden */
exports.processRequestWithToken = async (req, res) => {

  const { email } = req.body;

  const client = req.pgClient;
  const slug = req.tenantSlug;

  try {

    const result = await client.query(
      'SELECT id FROM users WHERE email = $1',
      [email]
    );

    if (!result.rows.length) {

      return flashErrorAndRedirect(
        req,
        res,
        '❌ E-Mail nicht gefunden.',
        '/reset'
      );

    }

    const token = crypto.randomBytes(32).toString('hex');

    const expiresAt = Date.now() + (15 * 60 * 1000);

    const baseUrl = process.env.BASE_URL || 'http://localhost:4000';

    const resetLink = `${baseUrl}/reset/token/${token}`;

    await client.query(
      `
      INSERT INTO reset_tokens (email, token, expires_at)
      VALUES ($1,$2,to_timestamp($3/1000.0))
      `,
      [email, token, expiresAt]
    );

    await sendPasswordReset(email, resetLink);

    return flashSuccessAndRedirect(
      req,
      res,
      `✔️ Ein Link wurde an <strong>${email}</strong> gesendet.`,
      '/'
    );

  } catch (err) {

    console.error('❌ Reset Fehler:', err.message);

    return flashErrorAndRedirect(
      req,
      res,
      '❌ Fehler beim Senden.',
      '/reset'
    );

  }

};

/* 📄 Formular neues Passwort */
exports.showResetFormWithToken = async (req, res) => {

  const { token } = req.params;

  const client = req.pgClient;

  try {

    const row = await client.query(
      'SELECT * FROM reset_tokens WHERE token = $1',
      [token]
    );

    const resetToken = row.rows[0];

    if (!resetToken || new Date(resetToken.expires_at) < new Date()) {

      return flashErrorAndRedirect(
        req,
        res,
        '❌ Der Link ist ungültig oder abgelaufen.',
        '/reset'
      );

    }

    res.render('reset-password-token', {
      layout: 'layout',
      title: 'Neues Passwort setzen – Kanian',
      bodyClass: 'auth-page',
      token,
      csrfToken: req.csrfToken()
    });

  } catch (err) {

    console.error('❌ Reset Token Fehler:', err.message);

    return flashErrorAndRedirect(
      req,
      res,
      '❌ Interner Fehler.',
      '/reset'
    );

  }

};

/* 🔐 Passwort setzen */
exports.setNewPasswordWithToken = async (req, res) => {

  const { token } = req.params;
  const { password } = req.body;

  const client = req.pgClient;
  const slug = req.tenantSlug;

  try {

    const result = await client.query(
      'SELECT * FROM reset_tokens WHERE token = $1',
      [token]
    );

    const row = result.rows[0];

    if (!row || new Date(row.expires_at) < new Date()) {

      return flashErrorAndRedirect(
        req,
        res,
        '❌ Der Link ist ungültig oder abgelaufen.',
        '/reset'
      );

    }

    const hash = await bcrypt.hash(password, 10);

    await client.query(
      'UPDATE users SET password = $1 WHERE email = $2',
      [hash, row.email]
    );

    await logAudit({
      action: 'PASSWORD_RESET',
      event_type: EventType.PASSWORD_RESET,
      tenantSlug: slug,
      ip: req.ip,
      pgClient: client
    });

    await client.query(
      'DELETE FROM reset_tokens WHERE token = $1',
      [token]
    );

    return flashSuccessAndRedirect(
      req,
      res,
      '✅ Passwort erfolgreich geändert.',
      '/'
    );

  } catch (err) {

    console.error('❌ Reset Fehler:', err.message);

    return flashErrorAndRedirect(
      req,
      res,
      '❌ Fehler beim Zurücksetzen.',
      '/reset'
    );

  }

};