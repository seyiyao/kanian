const express = require('express');
const router = express.Router();

const {
  isCoreAuthenticated,
  requireCoreRole
} = require('@core/middleware/core-auth.middleware');

const {
    listAuditReports
  } = require('../controllers/auditReports.controller');

// 🔒 Nur Owner oder Superadmin
router.use(
  isCoreAuthenticated,
  requireCoreRole(['owner', 'superadmin'])
);

router.get('/', listAuditReports);

module.exports = router;