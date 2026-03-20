const express = require('express');
const router = express.Router();
const { isTenantAuthenticated } = require('../middleware/tenant-auth.middleware');
const ctrl = require('../controllers/notifications.controller');

router.get('/', isTenantAuthenticated, ctrl.list);        // Glocke
router.get('/all', isTenantAuthenticated, ctrl.listAll);  // Verlauf
router.post('/:id/read', isTenantAuthenticated, ctrl.markAsRead);

module.exports = router;
