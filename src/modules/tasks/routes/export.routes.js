const express = require('express');
const router = express.Router();

const { requirePermission } =
  require('@tenant/middleware/permission.middleware');

const exportTicketsController =
  require('@tasks-controllers/export/exportTickets.controller');

const exportDetailController =
  require('@tasks-controllers/export/exportDetail.controller');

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