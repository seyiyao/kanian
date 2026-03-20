const express = require('express');
const router = express.Router();

const { requirePermission } =
  require('@tenant/middleware/permission.middleware');

const {
  updateTicketStatusSchema
} = require('@tasks/validators/tickets.validator');

const { validateBody } =
  require('@tasks/middleware/validate.middleware');

const updateTicketStatusSchemaMiddleware =
  validateBody(updateTicketStatusSchema);

const updateStatusController =
  require('@tasks-controllers/tickets/updateStatus.controller');

/* =========================================================
 * 🔄 STATUS
 * ========================================================= */

router.post('/:id([A-Za-z0-9_-]+)/status',
  requirePermission('tasks.tickets.status.update'),
  updateTicketStatusSchemaMiddleware,
  updateStatusController
);

module.exports = router;