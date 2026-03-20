const express = require('express');
const router = express.Router();

const { requirePermission } =
  require('@tenant/middleware/permission.middleware');

const newTicketController =
  require('@tasks-controllers/tickets/newTicket.controller');

const createTicketController =
  require('@tasks-controllers/tickets/createTicket.controller');

/* =========================================================
 * ✏️ CREATE
 * ========================================================= */
router.get('/new',
  requirePermission('tasks.tickets.create'),
  newTicketController
);

router.post('/',
  requirePermission('tasks.tickets.create'),
  createTicketController
);

module.exports = router;