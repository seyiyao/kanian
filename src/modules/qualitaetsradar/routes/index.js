const router = require('express').Router();

const { isTenantAuthenticated } =
  require('@tenant/middleware/tenant-auth.middleware');

const { requirePermission } =
  require('@tenant/middleware/permission.middleware');
  const themeScope = require('../middleware/themeScope');
/* =====================================================
   🔐 BASIS – AUTH + MODULZUGANG
   ===================================================== */

router.use(isTenantAuthenticated);
router.use(requirePermission('module.begehungen'));

/* 🔐 THEME SCOPE – GLOBAL */
router.use(themeScope);

/* =====================================================
   📘 READ
   ===================================================== */

router.use(
  requirePermission('begehungen.view'),
  require('./checklist.read.routes')
);

/* =====================================================
   ▶ EXECUTE
   ===================================================== */

router.use(
  requirePermission('begehungen.execute'),
  require('./checklist.execute.routes')
);

/* =====================================================
   🧾 ACTIONS
   ===================================================== */

router.use(require('./checklist.actions.routes'));

/* =====================================================
   📊 STATS
   ===================================================== */

router.use(
  requirePermission('begehungen.stats.view'),
  require('./checklist.stats.routes')
);

/* =====================================================
   📤 EXPORT
   ===================================================== */
   router.use(
    '/export',
    require('./checklist.export.routes')
  );

/* =====================================================
   🔐 MANAGEMENT
   ===================================================== */

router.use(
  '/management',
  require('./management.routes')
);

module.exports = router;
