const express = require('express');
const router = express.Router();

const { requirePermission } =
  require('@tenant/middleware/permission.middleware');

const validateListQuery =
  require('@tasks/middleware/listQuery.validator');

/* =========================================================
 * 📖 READ CONTROLLER
 * ========================================================= */
const listController =
  require('@tasks-controllers/read/list.controller');
const listMyController =
  require('@tasks-controllers/read/listMy.controller');
const listArchiveController =
  require('@tasks-controllers/read/listArchive.controller');
const kanbanController =
  require('@tasks-controllers/read/kanban.controller');
const searchController =
  require('@tasks-controllers/read/search.controller');
const searchAdvancedController =
  require('@tasks-controllers/read/searchAdvanced.controller');
const listTeamController =
  require('@tasks-controllers/read/listTeam.controller');
const slaController =
  require('@tasks-controllers/read/slaOverview.controller');
const governanceMonitorController =
  require('@tasks-controllers/read/governanceMonitor.controller');

/* =========================================================
 * 📖 READ ENDPOINTS
 * ========================================================= */

router.get('/my',
  requirePermission('tasks.tickets.view'),
  listMyController
);

router.get('/team',
  requirePermission('tasks.tickets.view'),
  listTeamController
);

router.get('/list',
  requirePermission('tasks.tickets.view'),
  validateListQuery,
  listController
);

router.get('/open',
  requirePermission('tasks.tickets.view'),
  (req, res, next) => {
    req.query.status = 'open';
    req.query.mode = 'management';
    listController(req, res, next);
  }
);

router.get('/overdue',
  requirePermission('tasks.tickets.view'),
  (req, res, next) => {
    req.query.status = 'overdue';
    req.query.mode = 'management';
    listController(req, res, next);
  }
);

router.get('/review',
  requirePermission('tasks.tickets.view'),
  (req, res, next) => {
    req.query.status = 'ready_for_review';
    req.query.mode = 'management';
    listController(req, res, next);
  }
);

router.get('/kanban',
  requirePermission('tasks.tickets.view'),
  kanbanController
);

/* =========================================================
 * 📊 SLA GOVERNANCE
 * ========================================================= */

router.get('/sla',
  requirePermission('tasks.governance.view'),
  slaController.overview
);

router.get('/sla/details',
  requirePermission('tasks.governance.view'),
  slaController.details
);

/* =========================================================
 * 🚨 GOVERNANCE MONITOR
 * ========================================================= */

router.get('/governance/monitor',
  requirePermission('tasks.governance.view'),
  governanceMonitorController.overview
);

router.get('/archive',
  requirePermission('tasks.tickets.archive.view'),
  listArchiveController
);

router.get('/search',
  requirePermission('tasks.tickets.view'),
  searchController
);

router.get('/search/advanced',
  requirePermission('tasks.tickets.view'),
  searchAdvancedController
);

module.exports = router;