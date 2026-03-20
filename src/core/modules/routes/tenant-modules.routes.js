'use strict';
const express = require('express');
const router = express.Router();
const { isCoreAuthenticated } = require('../../../tenant-middleware/tenant-auth.middleware');
const ctrl = require('../controllers/tenant-modules.controller');

router.get('/core/admin/modules/:tenantId', isCoreAuthenticated, ctrl.listModulesForTenant);
router.post('/core/admin/modules/:tenantId', isCoreAuthenticated, ctrl.updateModulesForTenant);

module.exports = router;
