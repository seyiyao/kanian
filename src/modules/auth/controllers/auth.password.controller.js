'use strict';

const { forcePasswordChangeService } = require('../services/auth.password.service');

console.log('✅ auth.password.controller.js geladen...');

/* ─────────────────────────────────────────────
   📄 Formular anzeigen
──────────────────────────────────────────── */
exports.forcePasswordForm = (req, res) => {
  return res.render('force-password', {
    layout: 'layout',
    title: 'Passwort ändern',
    bodyClass: 'auth-page',
    user: req.session?.tenantUser || null
  });
};

/* ─────────────────────────────────────────────
   🔄 Passwort speichern
──────────────────────────────────────────── */
exports.forcePasswordChange = async (req, res) => {
  return forcePasswordChangeService(req, res);
};