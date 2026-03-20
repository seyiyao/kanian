'use strict';

const axios = require('axios');
const { audit } = require('@utils/audit/audit.helper');
const { logError } = require('@infrastructure/audit/audit-client');

exports.verifySetupLink = async (req, res) => {
  const token = req.query.token;
  const ip =
    req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.ip;
  const userAgent = req.headers['user-agent'];

  if (!token) {
    return res.status(400).render('error', {
      layout: 'layout',
      title: 'Ungültiger Link',
      errorTitle: 'Kein Token angegeben',
      errorMessage: 'Der Setup-Link ist unvollständig oder beschädigt.'
    });
  }

  try {
    const response = await axios.post(
      `${process.env.CORE_INTERNAL_URL}/api/internal/setup/verify`,
      { token },
      { timeout: 5000 }
    );

    if (!response.data.valid) {
      return res.status(403).render('error', {
        layout: 'layout',
        title: 'Setup-Token ungültig',
        errorTitle: 'Token abgelaufen oder falsch',
        errorMessage: 'Dieser Setup-Link ist nicht mehr gültig.'
      });
    }

    const tenant = response.data.tenant;

    // 🔎 Tenant-seitiges Audit (nur Metadaten)
    await audit(
      null,
      null,
      tenant,
      'SETUP_TOKEN_VERIFIED',
      'Setup-Token via Core API bestätigt',
      { ip, userAgent }
    );

    return res.redirect(
      `/onboarding/account?tenant=${encodeURIComponent(tenant)}`
    );

  } catch (err) {
    console.error('❌ [verifySetupLink] Fehler:', err.message);
    await logError(err);

    return res.status(500).render('error', {
      layout: 'layout',
      title: 'Fehler beim Setup',
      errorTitle: 'Core nicht erreichbar',
      errorMessage: 'Interne Verifikation fehlgeschlagen.'
    });
  }
};