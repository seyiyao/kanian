// src/routes/smoke.routes.js
const express = require('express');
const router = express.Router();
const { audit } = require('../utils/audit/audit.helper');

// 🚀 Smoke-Test Route (ohne Auth)
router.get('/smoke-test', async (req, res) => {
  try {
    await audit(
      req.session?.user?.id || '00000000-0000-0000-0000-000000000000',
      req.mandant_id || '431d2998-72ae-47a5-a0b7-e33479b5940c', // demo Tenant-ID
      req.tenantSlug || 'demo',
      'SMOKE_TEST_API',
      'Smoke-Test via API',
      { ok: true },
      req.originalUrl
    );
    res.json({ success: true, message: 'Audit Smoke-Test erfolgreich!' });
  } catch (err) {
    console.error('❌ Smoke-Test API Fehler:', err.message);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
