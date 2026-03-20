'use strict';

const bcrypt = require('bcrypt');

const { getValidInvite } = require('@core/admin/setup-token/utils/setup-invite.util');
const { getTenantPool } = require('@tenant/database/tenantPoolFactory');

const { logAction } = require('@infrastructure/audit/audit-client');
const { logSetupAccess } = require('@core/admin/setup-token/audit/setup-audit.service');

const { notifyAdmin, notifySlack } = require('@core/admin/setup-token/utils/notify-admin.util');
const { isInternalIP } = require('@core/admin/setup-token/utils/network.util');

const { flashErrorAndRedirect, flashSuccessAndRedirect } = require('../../../utils/flash');

const corePool = require('@core/database/corePool');

/* ─────────────────────────────────────────────
   📄 Setup-Formular anzeigen
──────────────────────────────────────────── */
exports.showSetupFormWithToken = async (req, res) => {

  const { token } = req.query;

  if (!token) {

    await logSetupAccess({
      token: null,
      ip: req.ip,
      user: { email: '[unauthenticated]' },
      valid: false,
      reason: 'Setup-Zugriff ohne Token'
    });

    return res.status(403).render('error', {
      title: 'Zugriff verweigert',
      errorCode: 403,
      errorTitle: 'Kein Setup-Link',
      errorMessage: '❌ Für das Setup ist ein gültiger Einladungscode erforderlich.'
    });

  }

  try {

    const invite = await getValidInvite(token);

    await logSetupAccess({
      token,
      ip: req.ip,
      user: { email: '[setup]' },
      valid: !!invite,
      reason: invite ? 'Token gültig' : 'Token ungültig oder abgelaufen'
    });

    if (!invite) {

      return res.status(403).render('error', {
        title: 'Ungültiger oder abgelaufener Link',
        errorCode: 403,
        errorTitle: 'Setup nicht erlaubt',
        errorMessage: '❌ Bitte fordere einen neuen Setup-Link beim Administrator an.'
      });

    }

    res.render('setup', {
      layout: 'layout',
      title: 'Superadmin Setup – Kanian',
      invite,
      csrfToken: req.csrfToken()
    });

  } catch (err) {

    console.error('❌ Fehler bei Setup-Token:', err.message);

    await logSetupAccess({
      token,
      ip: req.ip,
      user: { email: '[unauthenticated]' },
      valid: false,
      reason: 'Interner Fehler beim Laden'
    });

    return res.status(500).render('error', {
      title: 'Fehler',
      errorCode: 500,
      errorMessage: '❌ Interner Fehler beim Laden des Setup-Links.'
    });

  }

};

/* ─────────────────────────────────────────────
   🛠️ Setup-Verarbeitung
──────────────────────────────────────────── */
exports.processSetupWithToken = async (req, res) => {

  const { name, email, password, token } = req.body;

  if (!name || !email || !password || !token) {

    return flashErrorAndRedirect(
      req,
      res,
      '❌ Alle Felder und gültiger Token sind erforderlich.',
      '/setup?token=' + encodeURIComponent(token)
    );

  }

  let invite;
  let tenantClient;

  try {

    invite = await getValidInvite(token);

    if (!invite) {

      await logSetupAccess({
        token,
        ip: req.ip,
        user: { email },
        valid: false,
        reason: 'Token ungültig oder abgelaufen'
      });

      return res.status(403).render('error', {
        title: 'Ungültiger Setup-Link',
        errorCode: 403,
        errorMessage: '❌ Der Link ist ungültig oder abgelaufen.'
      });

    }

    if (invite.max_registrations && invite.used_count >= invite.max_registrations) {

      return res.status(403).render('error', {
        title: 'Token nicht mehr gültig',
        errorCode: 403,
        errorMessage: '❌ Dieses Token wurde bereits vollständig verwendet.'
      });

    }

    if (process.env.SETUP_RESTRICT_TO_INTERNAL_IP === 'true' && !isInternalIP(req.ip)) {

      return res.status(403).render('error', {
        title: 'Nicht erlaubt',
        errorCode: 403,
        errorMessage: '❌ Registrierung nur aus dem internen Netzwerk erlaubt.'
      });

    }

    /* Tenant DB Verbindung */
    tenantClient = await getTenantPool(invite.tenant).connect();

    const userCheck = await tenantClient.query('SELECT COUNT(*) FROM users');

    if (parseInt(userCheck.rows[0].count, 10) > 0) {

      await logSetupAccess({
        token,
        ip: req.ip,
        user: { email },
        valid: false,
        reason: 'In diesem Mandanten existiert bereits ein Benutzer',
        pgClient: tenantClient
      });

      return res.status(403).render('error', {
        title: 'Setup blockiert',
        errorCode: 403,
        errorMessage: '❌ In diesem Mandanten existiert bereits ein Benutzer.'
      });

    }

    /* User erstellen */
    const hash = await bcrypt.hash(password, 10);

    const userInsert = await tenantClient.query(
      `
      INSERT INTO users (name,email,password)
      VALUES ($1,$2,$3)
      RETURNING id
      `,
      [name, email, hash]
    );

    const userId = userInsert.rows[0].id;

    /* Rolle holen */
    const roleRes = await tenantClient.query(
      `SELECT id FROM roles WHERE name ILIKE 'superadmin' LIMIT 1`
    );

    if (!roleRes.rows[0]) {

      throw new Error('Rolle "Superadmin" existiert nicht im Tenant');

    }

    const roleId = roleRes.rows[0].id;

    await tenantClient.query(
      'INSERT INTO user_roles (user_id,role_id) VALUES ($1,$2)',
      [userId, roleId]
    );

    /* Invite verbrauchen */
    await corePool.query(
      `
      UPDATE setup_invites
      SET used_count = used_count + 1,
          used = CASE
            WHEN max_registrations IS NOT NULL
            AND used_count + 1 >= max_registrations
            THEN true
            ELSE used
          END
      WHERE uuid = $1
      `,
      [invite.id]
    );

    await logAction({
      action: `👑 Superadmin-Setup (Token) für ${invite.tenant}`,
      user: { email },
      ip: req.ip,
      pgClient: tenantClient
    });

    await logSetupAccess({
      token,
      ip: req.ip,
      user: { email },
      valid: true,
      reason: 'Superadmin erfolgreich erstellt',
      pgClient: tenantClient
    });

    const timestamp = new Date().toLocaleString();

    await notifyAdmin(
      '🟢 Superadmin-Registrierung abgeschlossen',
      `Mandant: ${invite.tenant}<br>Email: ${email}<br>IP: ${req.ip}<br>Zeit: ${timestamp}`
    );

    await notifySlack(
      `🟢 Superadmin erstellt\nMandant: ${invite.tenant}\nEmail: ${email}\nIP: ${req.ip}\nZeit: ${timestamp}`
    );

    return flashSuccessAndRedirect(
      req,
      res,
      '✅ Superadmin wurde erstellt. Du kannst dich jetzt einloggen.',
      '/'
    );

  } catch (err) {

    console.error('❌ Setup fehlgeschlagen:', err.message);

    await logSetupAccess({
      token,
      ip: req.ip,
      user: { email },
      valid: false,
      reason: 'Interner Fehler beim Setup'
    });

    return flashErrorAndRedirect(
      req,
      res,
      '❌ Interner Fehler. Bitte erneut versuchen.',
      '/setup?token=' + encodeURIComponent(token)
    );

  } finally {

    if (tenantClient) tenantClient.release();

  }

};