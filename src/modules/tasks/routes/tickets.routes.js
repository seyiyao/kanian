// 📁 src/modules/tasks/routes/tickets.routes.js
const express = require('express');
const router = express.Router();

/* =========================================================
 * 🔐 AUTH & TENANT
 * ========================================================= */
const { isTenantAuthenticated } =
  require('@tenant/middleware/tenant-auth.middleware');

const tenantDbMiddleware =
  require('@tenant/middleware/tenantDb.middleware');

const { requirePermission } =
  require('@tenant/middleware/permission.middleware');

/* =========================================================
 * 📎 UPLOAD
 * ========================================================= */
const createUploader =
  require('@shared/middleware/fileUpload.middleware');

/* =========================================================
 * ✅ VALIDATOREN
 * ========================================================= */
const {
  updateTicketStatusSchema
} = require('../validators/tickets.validator');

const { validateBody } =
  require('../middleware/validate.middleware');

const updateTicketStatusSchemaMiddleware =
  validateBody(updateTicketStatusSchema);

const validateListQuery =
  require('../middleware/listQuery.validator');

const getTransitionsController =
  require('@tasks-controllers/tickets/getTransitions.controller');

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
 * 🎟️ TICKET CONTROLLER
 * ========================================================= */
const newTicketController =
  require('@tasks-controllers/tickets/newTicket.controller');
const createTicketController =
  require('@tasks-controllers/tickets/createTicket.controller');
const viewTicketController =
  require('@tasks-controllers/tickets/view.controller');
const updateStatusController =
  require('@tasks-controllers/tickets/updateStatus.controller');
const addCommentController =
  require('@tasks-controllers/tickets/addComment.controller');

/* =========================================================
 * 👥 ASSIGN CONTROLLER
 * ========================================================= */
const assignToUserController =
  require('@tasks-controllers/assign/assignToUser.controller');
const assignToTeamController =
  require('@tasks-controllers/assign/assignToTeam.controller');
const takeTicketController =
  require('@tasks-controllers/assign/takeTicket.controller');

/* =========================================================
 * 📤 EXPORT CONTROLLER
 * ========================================================= */
const exportTicketsController =
  require('@tasks-controllers/export/exportTickets.controller');
const exportDetailController =
  require('@tasks-controllers/export/exportDetail.controller');

/* =========================================================
 * 📎 Upload für Kommentare
 * ========================================================= */
const uploadComments = createUploader('ticket_comments', {
  field: 'attachments',
  multiple: true,
  maxCount: 3
});

/* =========================================================
 * 🔐 BASIS (AUTH → MODULE ACCESS)
 * ========================================================= */
router.use(isTenantAuthenticated);
router.use(tenantDbMiddleware);
router.use(requirePermission('module.tasks'));

/* =========================================================
 * 🏠 ROOT ENTRY (/tasks)
 * ========================================================= */
router.get('/', (req, res) => {
  const role = req.session?.user?.targetRole;

  if (!role) {
    return res.redirect('/dashboard');
  }

  switch (role) {
    case 'employee':
      return res.redirect('/tasks/my');
    case 'lead':
      return res.redirect('/tasks/team');
    case 'qm':
      return res.redirect('/tasks/list');
    default:
      return res.redirect('/tasks/my');
  }
});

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
 * 📊 SLA GOVERNANCE (READ-ONLY)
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
 * 🚨 GOVERNANCE MONITOR (ESCALATION & INACTIVITY)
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

/* =========================================================
 * ✏️ CREATE  (WICHTIG: MUSS VOR :id ROUTEN STEHEN)
 * ========================================================= */
router.get('/new',
  requirePermission('tasks.tickets.create'),
  newTicketController
);

router.post('/',
  requirePermission('tasks.tickets.create'),
  createTicketController
);

router.get('/:id([A-Za-z0-9_-]+)/transitions',
  requirePermission('tasks.tickets.view'),
  getTransitionsController
);

router.get('/:id([A-Za-z0-9_-]+)',
  requirePermission('tasks.tickets.view'),
  viewTicketController
);


/* =========================================================
 * 🔄 STATUS
 * ========================================================= */
router.post('/:id([A-Za-z0-9_-]+)/status',
  requirePermission('tasks.tickets.status.update'),
  updateTicketStatusSchemaMiddleware,
  updateStatusController
);

/* =========================================================
 * 💬 COMMENTS
 * ========================================================= */
router.post('/:id([A-Za-z0-9_-]+)/comments',
  requirePermission('tasks.tickets.comment'),
  ...uploadComments,
  addCommentController
);

/* =========================================================
 * 👥 ASSIGNMENTS
 * ========================================================= */
router.post('/:id([A-Za-z0-9_-]+)/take',
  requirePermission('tasks.tickets.take'),
  takeTicketController
);

router.post('/:id([A-Za-z0-9_-]+)/assign',
  requirePermission('tasks.tickets.assign'),
  assignToUserController
);

router.post('/:id([A-Za-z0-9_-]+)/assign-team',
  requirePermission('tasks.tickets.assign'),
  assignToTeamController
);

/* =========================================================
 * 📤 EXPORTS
 * ========================================================= */
router.get('/export',
  requirePermission('tasks.tickets.export'),
  exportTicketsController
);

router.get('/:id([A-Za-z0-9_-]+)/export',
  requirePermission('tasks.tickets.export'),
  exportDetailController
);

module.exports = router;
