'use strict';

const axios = require('axios');
const { audit } = require('@utils/audit/audit.helper');
const { logError } = require('@infrastructure/audit/audit-client');
const { connectToTenant } = require('../../tenants');
const { syncPermissions } = require('../helpers/syncPermissions');

/**
 * 🧭 Step 1 – Account anlegen
 */
exports.stepAccount = async (req, res) => {
  const tenant = req.query.tenant;
  if (!tenant) return res.redirect('/error');

  res.render('step-account', {
    layout: 'layout',
    title: 'Onboarding – Benutzerkonto',
    tenant,
    csrfToken: req.csrfToken(),
    success: req.flash('success'),
    error: req.flash('error')
  });
};

/**
 * 🧭 Step 2 – Abschluss / Tenant aktivieren
 * ❗ Aktivierung ausschließlich via Core-HTTP-API
 */
exports.stepFinish = async (req, res) => {
  const tenant = req.query.tenant;
  if (!tenant) return res.redirect('/error');

  try {
    await axios.post(
      `${process.env.CORE_INTERNAL_URL}/api/internal/setup/activate`,
      { tenant },
      { timeout: 5000 }
    );

    await audit(
      null,
      null,
      tenant,
      'ONBOARDING_FINISH',
      'Tenant via Core API aktiviert',
      { ip: req.ip }
    );

    req.flash('success', `🎉 Tenant ${tenant} erfolgreich aktiviert.`);

    return res.render('step-finish', {
      layout: 'layout',
      title: 'Onboarding abgeschlossen',
      tenant,
      success: req.flash('success')
    });

  } catch (err) {
    await logError(err);
    req.flash('error', 'Fehler beim Aktivieren des Tenants.');
    return res.redirect(`/onboarding/account?tenant=${tenant}`);
  }
};

/**
 * 📥 POST Account-Daten speichern (Superadmin-Konto)
 */
exports.createAccount = async (req, res) => {
  const tenant = req.body.tenant?.trim();
  const { name, email, password } = req.body;

  if (!tenant || !email || !password) {
    req.flash('error', 'Bitte alle Felder ausfüllen.');
    return res.redirect(`/onboarding/account?tenant=${tenant || ''}`);
  }

  let client;

  try {
    client = await connectToTenant(tenant);

    // 🔍 Default-Businessrolle
    const { rows: defaultRoles } = await client.query(
      `SELECT id FROM roles WHERE name = 'Verwaltung' LIMIT 1`
    );

    if (!defaultRoles.length) {
      throw new Error('Default-Businessrolle "Verwaltung" nicht gefunden.');
    }

    const defaultRoleId = defaultRoles[0].id;

    // 👤 Superadmin anlegen (Systemrolle)
    const { rows: inserted } = await client.query(
      `INSERT INTO users (
         name,
         email,
         password,
         system_role,
         role_id,
         created_at
       )
       VALUES (
         $1,
         $2,
         crypt($3, gen_salt('bf')),
         'superadmin',
         $4,
         NOW()
       )
       RETURNING id, email`,
      [name, email, password, defaultRoleId]
    );

    const userId = inserted[0].id;

    // 🔄 Permissions synchronisieren
    try {
      await syncPermissions(client, null);
    } catch (permErr) {
      await logError(permErr);
    }

    // 📘 Tenant-seitiges Audit (kein Meta-Zugriff!)
    await audit(
      null,
      null,
      tenant,
      'ONBOARDING_CREATE_USER',
      'Superadmin-Account angelegt',
      { email }
    );

    req.flash('success', '✅ Konto erstellt. Weiter zur Aktivierung.');
    return res.redirect(`/onboarding/finish?tenant=${tenant}`);

  } catch (err) {
    await logError(err);
    req.flash('error', `Fehler beim Erstellen des Kontos: ${err.message}`);
    return res.redirect(`/onboarding/account?tenant=${tenant}`);
  } finally {
    if (client) {
      try {
        await client.release();
      } catch (_) {}
    }
  }
};