const express = require('express');
const router = express.Router();

// 🧠 Controllers — DASHBOARD & SESSIONS

const sessionsListController =
  require('@qualitaetsradar-controllers/sessions/sessions.list.controller');
const sessionDetailController =
  require('@qualitaetsradar-controllers/sessions/session.detail.controller');

// 🧠 Controllers — ACTIONS (READ)
const actionsGroupedController =
  require('@qualitaetsradar-controllers/actions/actions.grouped.controller');
const actionsDetailController =
  require('@qualitaetsradar-controllers/actions/actions.detail.controller');
const actionsDrilldownController =
  require('@qualitaetsradar-controllers/actions/actions.drilldown.controller');
const actionsFreigebenController =
  require('@qualitaetsradar-controllers/actions/actions.freigeben.controller');

// 🛡️ Middlewares
const { apiLimiter } =
  require('@shared/middleware/rate-limit.middleware');

const { isTenantAuthenticated } =
  require('@tenant/middleware/tenant-auth.middleware');

const { requirePermission } =
  require('@tenant/middleware/permission.middleware');

// 🧱 Guards
const {
  requireBegehungRead
} = require('@qualitaetsradar/middleware/begehungen.guard');

/* =====================================================
   🔐 BASIS
   ===================================================== */

router.use(isTenantAuthenticated);
router.use(apiLimiter);


router.get(
  '/completed',
  requirePermission('begehungen.view'),
  requireBegehungRead,
  sessionsListController.list
);
/* =====================================================
   🏠 BASE ROUTE
   ===================================================== */

   router.get(
    '/',
    requirePermission('begehungen.view'),
    requireBegehungRead,
    (req, res) => {
      return res.redirect('/qualitaetsradar/completed');
    }
  );
/* =====================================================
   📂 SESSIONS
   ===================================================== */

router.get(
  '/session/:uuid',
  requirePermission('begehungen.view'),
  requireBegehungRead,
  sessionDetailController.sessionDetail
);

/* =====================================================
   🧾 MASSNAHMEN – READ
   ===================================================== */

router.get(
  '/massnahmen/:id',
  requirePermission('begehungen.view'),
  requireBegehungRead,
  actionsDetailController.detail
);

router.get(
  '/actions/grouped',
  requirePermission('begehungen.view'),
  requireBegehungRead,
  actionsGroupedController.overviewGrouped
);

router.get(
  '/actions/drilldown/:frage_id/:antwort',
  requirePermission('begehungen.view'),
  requireBegehungRead,
  actionsDrilldownController.drilldown
);

router.get(
  '/actions/freigegeben',
  requirePermission('begehungen.view'),
  requireBegehungRead,
  actionsFreigebenController.overviewFreigegeben
);

module.exports = router;
