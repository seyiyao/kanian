const express = require('express');
const router = express.Router();

const { requirePermission } =
  require('@tenant/middleware/permission.middleware');

const assignToUserController =
  require('@tasks-controllers/assign/assignToUser.controller');

const assignToTeamController =
  require('@tasks-controllers/assign/assignToTeam.controller');

const takeTicketController =
  require('@tasks-controllers/assign/takeTicket.controller');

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

module.exports = router;