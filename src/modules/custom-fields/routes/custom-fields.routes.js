const router = require('express').Router();
const ctrl = require('../controllers/custom-fields.controller');
const { isTenantAuthenticated, requirePermission } = require('@tenant/middleware/tenant-auth.middleware');

router.get('/', isTenantAuthenticated, requirePermission('custom_fields.manage'), ctrl.builder);
router.post('/create', isTenantAuthenticated, requirePermission('custom_fields.manage'), ctrl.create);

module.exports = router;
