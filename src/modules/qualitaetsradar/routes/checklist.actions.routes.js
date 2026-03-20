const express = require('express');
const router = express.Router();

// 🧠 Controllers
const freigebenController =
  require('@qualitaetsradar-controllers/actions/actions.freigeben.controller');
const drilldownController =
  require('@qualitaetsradar-controllers/actions/actions.drilldown.controller');
const loeschenController =
  require('@qualitaetsradar-controllers/actions/actions.loeschen.controller');
const linkTicketController =
  require('@qualitaetsradar-controllers/actions/actions.link-ticket.controller');

// 🛡️ Middlewares
const { apiLimiter } =
  require('@shared/middleware/rate-limit.middleware');

const { isTenantAuthenticated } =
  require('@tenant/middleware/tenant-auth.middleware');

const { requirePermission } =
  require('@tenant/middleware/permission.middleware');

// 🧱 Guards
const {
  requireMassnahmeCreate,
  requireMassnahmeUpdate,
  requireTicketLink
} = require('@qualitaetsradar/middleware/begehungen.guard');

/* =====================================================
   🔐 BASIS
   ===================================================== */

router.use(isTenantAuthenticated);
router.use(apiLimiter);

/* =====================================================
   📖 READ (Management Views)
   ===================================================== */

router.get(
  '/actions/open',
  requirePermission('begehungen.view'),
  requireMassnahmeUpdate,
  async (req, res, next) => {
    req.query.status = 'offen';
    req.query.mode = 'management';
    return freigebenController.overviewFreigegeben(req, res, next);
  }
);

router.get(
  '/actions/overdue',
  requirePermission('begehungen.view'),
  requireMassnahmeUpdate,
  async (req, res, next) => {
    req.query.status = 'overdue';
    req.query.mode = 'management';
    return freigebenController.overviewFreigegeben(req, res, next);
  }
);

/* =====================================================
   🧾 ACTIONS – CREATE
   ===================================================== */

router.post(
  '/actions/freigeben',
  requirePermission('begehungen.edit'),
  requireMassnahmeCreate,
  freigebenController.freigeben
);

router.post(
  '/actions/create/:frage_id/:antwort',
  requirePermission('begehungen.edit'),
  requireMassnahmeCreate,
  drilldownController.createFromDrilldown
);

/* =====================================================
   🧾 ACTIONS – UPDATE
   ===================================================== */
   router.post(
    '/actions/loeschen',
    requirePermission('begehungen.massnahmen.ignore'),
    requireMassnahmeUpdate,
    loeschenController.loeschen
  );

/* =====================================================
   🎫 LINK TICKET
   ===================================================== */

router.post(
  '/actions/link-ticket',
  requirePermission('begehungen.edit'),
  requireTicketLink,
  linkTicketController.linkToTicket
);

module.exports = router;