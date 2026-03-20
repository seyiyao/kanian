const express = require('express');
const router = express.Router();

/* =====================================================
   🔐 AUTH / RBAC
   ===================================================== */

const {
  isTenantAuthenticated
} = require('@tenant/middleware/tenant-auth.middleware');

const { requirePermission } =
  require('@tenant/middleware/permission.middleware');

const { requireQMB } =
  require('../middleware/requireBegehungenRole');

const requireAuthor =
  require('../middleware/requireAuthor');

const requireExecutor =
  require('../middleware/requireExecutor');

/* =====================================================
   🔐 BASIS
   ===================================================== */

router.use(isTenantAuthenticated);
router.use(requirePermission('module.begehungen'));

/* =====================================================
   📋 CHECKLISTS
   ===================================================== */

router.get(
  '/checklists',
  requirePermission('begehungen.view'),
  requireExecutor,
  require('../controllers/management/checklists/checklists.list.controller')
);

router.post(
  '/checklists',
  requirePermission('begehungen.edit'),
  requireQMB,
  require('../controllers/management/checklists/checklists.create.controller')
);

router.post(
  '/checklists/:id',
  requirePermission('begehungen.edit'),
  requireQMB,
  require('../controllers/management/checklists/checklists.update.controller')
);

/* =====================================================
   🧩 PRÜFBEREICHE
   ===================================================== */

router.get(
  '/pruefbereiche',
  requirePermission('begehungen.view'),
  requireQMB,
  require('../controllers/management/pruefbereiche/pruefbereiche.list.controller')
);

router.post(
  '/pruefbereiche',
  requirePermission('begehungen.edit'),
  requireAuthor,
  require('../controllers/management/pruefbereiche/pruefbereiche.create.controller')
);

router.post(
  '/pruefbereiche/:id',
  requirePermission('begehungen.edit'),
  requireAuthor,
  require('../controllers/management/pruefbereiche/pruefbereiche.update.controller')
);

router.post(
  '/pruefbereiche/:id/delete',
  requirePermission('begehungen.edit'),
  requireAuthor,
  require('../controllers/management/pruefbereiche/pruefbereiche.delete.controller')
);

router.post(
  '/pruefbereiche/:id/reactivate',
  requirePermission('begehungen.edit'),
  requireAuthor,
  require('../controllers/management/pruefbereiche/pruefbereiche.reactivate.controller')
);

/* =====================================================
   ❓ FRAGEN
   ===================================================== */

router.get(
  '/fragen',
  requirePermission('begehungen.view'),
  requireExecutor,
  require('../controllers/management/fragen/fragen.list.controller')
);

// ✅ Drawer – MUSS vor :uuid Routen stehen
router.get(
  '/fragen/drawer',
  requirePermission('begehungen.view'),
  requireExecutor,
  require('../controllers/management/fragen/fragen.create-drawer.controller')
);

router.post(
  '/fragen',
  requirePermission('begehungen.edit'),
  requireAuthor,
  require('../controllers/management/fragen/fragen.create.controller')
);

router.get(
  '/fragen/:uuid/edit',
  requirePermission('begehungen.view'),
  requireExecutor,
  require('../controllers/management/fragen/fragen.edit.controller')
);

router.post(
  '/fragen/:uuid',
  requirePermission('begehungen.edit'),
  requireAuthor,
  require('../controllers/management/fragen/fragen.update.controller')
);

router.post(
  '/fragen/:uuid/position',
  requirePermission('begehungen.edit'),
  requireAuthor,
  require('../controllers/management/fragen/fragen.update-position.controller')
);

router.get(
  '/fragen/:uuid/versionen',
  requirePermission('begehungen.view'),
  requireExecutor,
  require('../controllers/management/fragen/fragen.versions.controller')
);

router.post(
  '/fragen/:uuid/duplizieren',
  requirePermission('begehungen.edit'),
  requireAuthor,
  require('../controllers/management/fragen/fragen.duplicate.controller')
);

router.post(
  '/fragen/:uuid/delete',
  requirePermission('begehungen.edit'),
  requireAuthor,
  require('../controllers/management/fragen/fragen.delete.controller')
);

router.post(
  '/fragen/:uuid/report',
  requirePermission('begehungen.execute'),
  requireExecutor,
  require('../controllers/management/fragen/fragen.report.controller')
);

/* =====================================================
   ⚠️ ISSUES (Governance)
   ===================================================== */

   router.get(
    '/issues',
    requirePermission('begehungen.view'),
    requireQMB,
    require('../controllers/management/issues/issues.list.controller')
  );

  router.post(
    '/issues/:id/resolve',
    requirePermission('begehungen.edit'),
    requireQMB,
    require('../controllers/management/issues/issues.resolve.controller')
  );
  
/* =====================================================
   🧾 TEMPLATES
   ===================================================== */

router.get(
  '/templates/import',
  requirePermission('begehungen.view'),
  requireQMB,
  require('../controllers/management/templates/templates.import.page.controller')
);

const createImportUploader = require('@shared/middleware/importUpload.middleware');
const { buildCsrf } = require('@shared/middleware/csrf');

router.post(
  '/templates/import',
  requirePermission('begehungen.edit'),
  requireAuthor,
  ...buildCsrf(),
  createImportUploader(),
  require('../controllers/management/templates/templates.import.controller')
);

router.get(
  '/templates',
  requirePermission('begehungen.view'),
  requireQMB,
  require('../controllers/management/templates/templates.page.controller')
);

router.post(
  '/templates',
  requirePermission('begehungen.edit'),
  requireAuthor,
  require('../controllers/management/templates/templates.create.controller')
);

router.get(
  '/templates/:id/preview',
  requirePermission('begehungen.view'),
  requireQMB,
  require('../controllers/management/templates/templates.preview.controller')
);

router.post(
  '/templates/:id',
  requirePermission('begehungen.edit'),
  requireQMB,
  require('../controllers/management/templates/templates.update.controller')
);

/* =====================================================
   ▶️ SESSIONS (Execution Bereich)
   ===================================================== */

router.get(
  '/sessions',
  requirePermission('begehungen.view'),
  requireExecutor,
  require('../controllers/management/sessions/sessions.list.controller')
);

router.get(
  '/sessions/:id',
  requirePermission('begehungen.view'),
  requireExecutor,
  require('../controllers/management/sessions/sessions.get.controller')
);

router.post(
  '/sessions/start',
  requirePermission('begehungen.execute'),
  requireExecutor,
  require('../controllers/management/sessions/sessions.start.controller')
);

module.exports = router;