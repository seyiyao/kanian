const express = require('express');
const router = express.Router();
const { isTenantAuthenticated, requirePermission } = require('@tenant/middleware/tenant-auth.middleware');
const { logAudit } = require('@infrastructure/audit/audit-client');

// 📝 API: Client-Logs
router.post(
  '/api/log-client-action',
  isTenantAuthenticated,
  requirePermission('module.logging.client'),
  async (req, res) => {
    const user = req.session?.user || { email: 'client@local' };
    const ip = req.ip;
    const { action } = req.body;

    if (action && action.startsWith('[CLIENT]')) {
      // Nur Filelog, kein DB-Insert
      await logAudit({
        action,
        user,
        ip,
        pgClient: null
      });
    } else {
      // Optional: DB-Insert möglich
      await logAudit({
        action,
        user,
        ip
      });
    }

    res.sendStatus(204);
  }
);

module.exports = router;
