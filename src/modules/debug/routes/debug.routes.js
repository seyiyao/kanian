const express = require('express');
const router = express.Router();

const { isTenantAuthenticated } = require('@tenant/middleware/tenant-auth.middleware');

router.get('/debug/session', isTenantAuthenticated, (req, res) => {
  const user = req.session.tenantUser || null;
  const tenant = req.session.tenant || null;
  const pgClient = !!req.pgClient;
  const tenantSlug = req.tenantSlug || null;

  res.render('debug-session', {
    layout: 'layout',
    title: '🛠️ Session-Debug',
    sessionData: {
      user,
      tenant,
      tenantSlug,
      pgClient,
      sessionId: req.sessionID,
    }
  });
});

module.exports = router;
