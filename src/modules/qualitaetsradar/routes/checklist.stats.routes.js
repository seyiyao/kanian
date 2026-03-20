const express = require('express');
const router = express.Router();

// 🧠 Controllers — STATS (READ)
const statsOverviewController =
  require('@qualitaetsradar-controllers/stats/stats.overview.controller');

const statsJsonController =
  require('@qualitaetsradar-controllers/stats/stats.json.controller');

// 🛡️ Middlewares
const { apiLimiter } =
  require('@shared/middleware/rate-limit.middleware');

const { isTenantAuthenticated } =
  require('@tenant/middleware/tenant-auth.middleware');

const { requirePermission } =
  require('@tenant/middleware/permission.middleware');

// 🧱 Guards
const requireStatsAccess =
  require('@qualitaetsradar/middleware/requireStatsAccess');
/* =====================================================
   🔐 BASIS
   ===================================================== */

router.use(isTenantAuthenticated);
router.use(apiLimiter);

/* =====================================================
   📈 STATISTIK (Governance only)
   ===================================================== */

router.get(
  '/stats',
  requirePermission('begehungen.stats.view'),
  requireStatsAccess,
    statsOverviewController.overview
);

router.get(
  '/stats/json',
  requirePermission('begehungen.stats.view'),
  requireStatsAccess,
    statsJsonController.json
);

module.exports = router;