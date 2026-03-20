// 📁 src/modules/legal/routes/legal.routes.js
const express = require('express');
const router = express.Router();

/**
 * 🌍 Öffentlich zugängliche Legal-Seiten
 * - Keine Authentifizierung nötig
 * - Inhalte für alle erreichbar
 */
router.get('/datenschutz', (req, res) => {
  res.render('datenschutz', {
    layout: 'layout',
    title: '📜 Datenschutzerklärung',
    bodyClass: 'legal-page',
    user: req.session?.user || null
  });
});

router.get('/impressum', (req, res) => {
  res.render('impressum', {
    layout: 'layout',
    title: 'ℹ️ Impressum',
    bodyClass: 'legal-page',
    user: req.session?.user || null
  });
});

module.exports = router;
