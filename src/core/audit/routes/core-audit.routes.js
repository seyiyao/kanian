const express = require('express');
const router = express.Router();

const {
  isCoreAuthenticated,
  requireCoreRole
} = require('@core/middleware/core-auth.middleware');

const {
  showCoreAuditLog,
  getPaginatedLogs
} = require('../controllers/core-audit.controller');

// 🔒 Nur Owner oder Superadmin
router.use(
  isCoreAuthenticated,
  requireCoreRole(['owner', 'superadmin'])
);

router.get('/audit-log', showCoreAuditLog);
router.get('/audit-log/paginated', getPaginatedLogs);

module.exports = router;