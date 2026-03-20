// 📁 src/modules/reports/routes/reports.routes.js
const express = require('express');
const router = express.Router();
const { generateMdkReport } = require('../controllers/report.controller');
const { isTenantAuthenticated, requirePermission } = require('@tenant/middleware/tenant-auth.middleware');
const tenantDb = require('@tenant/middleware/tenantDb.middleware');

// Authentifizierung & Tenant sicherstellen
router.use(isTenantAuthenticated);
router.use(tenantDb);

// 📄 MDK-Report generieren
router.get('/mdk', requirePermission('reports.view'), generateMdkReport);

module.exports = router;
