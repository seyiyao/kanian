'use strict';

const express = require('express');
const router = express.Router();

/* ─────────────────────────────────────────────
   📊 Manuell & deterministisch gemountete Module
──────────────────────────────────────────── */

router.use('/dashboard',
  require('../../modules/dashboard/routes/dashboard.routes')
);

router.use('/tasks',
  require('../../modules/tasks/routes/tickets.routes')
);

router.use('/qualitaetsradar',
  require('../../modules/qualitaetsradar/routes')
);

/* ─────────────────────────────────────────────
   🔁 Legacy Redirect
──────────────────────────────────────────── */

router.use('/begehungen', (req, res) => {
  if (res.headersSent) return;
  const newPath = req.originalUrl.replace(
    /^\/begehungen(\/checklist)?/,
    '/qualitaetsradar'
  );
  return res.redirect(301, newPath);
});

/* ─────────────────────────────────────────────
   🏠 Root
──────────────────────────────────────────── */

router.get('/', (req, res) => {

  if (res.headersSent) return;

  const user = req.session?.tenantUser;

  if (user?.tenant_id) {
    return res.redirect('/dashboard');
  }

  return res.render('login', {
    layout: 'layout',
    title: 'Willkommen bei Kanian',
    bodyClass: 'auth-page'
  });

});

/* ─────────────────────────────────────────────
   📂 Files
──────────────────────────────────────────── */

router.use('/files', require('./files'));

/* ─────────────────────────────────────────────
   🔔 Notifications
──────────────────────────────────────────── */

router.use('/notifications', require('./notifications.route'));

/* ─────────────────────────────────────────────
   🩺 Health
──────────────────────────────────────────── */

router.use('/health', require('./health.routes'));

module.exports = router;