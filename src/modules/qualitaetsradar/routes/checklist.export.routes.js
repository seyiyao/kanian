'use strict';

const express = require('express');
const router = express.Router();

// 🧠 Controllers
const exportSessionsPdfController =
  require('@qualitaetsradar-controllers/export/audit/export.sessions.pdf.controller');

const exportSessionPdfController =
  require('@qualitaetsradar-controllers/export/audit/export.session.pdf.controller');

const exportSessionCsvController =
  require('@qualitaetsradar-controllers/export/audit/export.session.csv.controller');

const exportMatrixExcelController =
  require('@qualitaetsradar-controllers/export/audit/export.matrix.excel.controller');

const exportFreigegebenController =
  require('@qualitaetsradar-controllers/export/audit/export.actions.freigegeben.controller');

const exportStatsPdfController =
  require('@qualitaetsradar-controllers/export/stats/export.stats.pdf.controller');

const exportStatsPptController =
  require('@qualitaetsradar-controllers/export/stats/export.stats.ppt.controller');

// 🛡️ Middlewares
const { apiLimiter } =
  require('@shared/middleware/rate-limit.middleware');

const { isTenantAuthenticated } =
  require('@tenant/middleware/tenant-auth.middleware');

const { requirePermission } =
  require('@tenant/middleware/permission.middleware');

// 🧱 Guards
const {
  requireBegehungExport
} = require('@qualitaetsradar/middleware/begehungen.guard');

/* =====================================================
   🔐 BASIS
   ===================================================== */

router.use(isTenantAuthenticated);
router.use(apiLimiter);

/* =====================================================
   📤 EXPORT – AUDIT
   ===================================================== */

router.get(
  '/audit/sessions/pdf',
  requireBegehungExport,
  exportSessionsPdfController.exportSessionsPdf
);

router.get(
  '/audit/session/:uuid/pdf',
  requireBegehungExport,
  exportSessionPdfController.exportSessionDetailPdf
);

router.get(
  '/audit/session/:uuid/csv',
  requireBegehungExport,
  exportSessionCsvController.exportSessionDetailCsv
);

router.get(
  '/audit/matrix/excel',
  requireBegehungExport,
  exportMatrixExcelController.exportMatrixExcel
);

router.get(
  '/audit/actions/freigegeben/:format',
  requireBegehungExport,
  exportFreigegebenController.exportFreigegeben
);

/* =====================================================
   📊 EXPORT – STATS
   ===================================================== */

router.get(
  '/stats/pdf',
  requirePermission('begehungen.stats.export'),
  exportStatsPdfController.exportPdf
);

router.get(
  '/stats/ppt',
  requirePermission('begehungen.stats.export'),
  exportStatsPptController.exportPpt
);

module.exports = router;