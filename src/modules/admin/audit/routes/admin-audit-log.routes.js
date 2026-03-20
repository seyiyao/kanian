const express = require('express');
const path = require('path');
const fs = require('fs');

const router = express.Router();

// 🔒 Auth & Berechtigungen
const {
  isTenantAuthenticated,
  requirePermission
} = require('@tenant/middleware/tenant-auth.middleware');

// 🎯 Controller
const auditCtrl = require('../controllers/audit-log.controller');

// 🛡️ Middleware: Tenant-Infos durchreichen
router.use((req, res, next) => {

  const user = req.session?.tenantUser;

  req.tenantSlug = user?.tenantSlug || null;
  req.tenantId = user?.tenant_id || null;

  next();

});

// 🧾 Audit-Log Startseite
router.get('/audit-log',
  isTenantAuthenticated,
  requirePermission('auditlogs.view'),
  auditCtrl.showAuditLog
);

// 📊 Paginated Audit-Logs
router.get('/audit-log/paginated',
  isTenantAuthenticated,
  requirePermission('auditlogs.view'),
  auditCtrl.getPaginatedLogs
);

// 📤 Export als CSV
router.get('/audit-log/export/csv',
  isTenantAuthenticated,
  requirePermission('auditlogs.view'),
  auditCtrl.exportAuditLogCSV
);

// 📄 Export als PDF
router.get('/audit-log/export/pdf',
  isTenantAuthenticated,
  requirePermission('auditlogs.view'),
  auditCtrl.exportAuditLogPDF
);

// 📦 Archiv-Download (Mandantenfähig)
router.get('/audit-log/archive/:filename',
  isTenantAuthenticated,
  requirePermission('auditlogs.view'),
  (req, res) => {
    const fileName = path.basename(req.params.filename); // schützt vor Pfad-Traversal
    const slug = req.tenantSlug || 'global';
    const archivePath = path.join(__dirname, '../../../../logs/archive', slug, fileName);

    if (fs.existsSync(archivePath)) {
      res.download(archivePath);
    } else {
      res.status(404).send('Archiv nicht gefunden.');
    }
  }
);

// 📅 Verfügbare Jahre
router.get('/audit-log/available-years',
  isTenantAuthenticated,
  requirePermission('auditlogs.view'),
  auditCtrl.getAvailableYears
);

// 🧠 Verfügbare Aktionen (für Filter)
router.get('/audit-log/available-actions',
  isTenantAuthenticated,
  requirePermission('auditlogs.view'),
  auditCtrl.getAvailableActions
);

// 🔍 User Details (Admin only)
router.get('/audit-log/user/:uuid',
  isTenantAuthenticated,
  requirePermission('admin.users.view'),
  auditCtrl.getUserDetails
);




module.exports = router;
