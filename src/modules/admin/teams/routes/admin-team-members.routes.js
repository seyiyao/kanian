const express = require('express');
const router = express.Router({ mergeParams: true });
const controller = require('../controllers/admin-team-members.controller');

const {
  isTenantAuthenticated,
  requirePermission
} = require('@tenant/middleware/tenant-auth.middleware');

router.get('/drawer',
  isTenantAuthenticated,
  requirePermission('admin.panel.view'),
  controller.showMembers
);

router.post('/save',
  isTenantAuthenticated,
  requirePermission('admin.panel.view'),
  controller.addOrUpdateMember
);

router.post('/remove',
  isTenantAuthenticated,
  requirePermission('admin.panel.view'),
  controller.removeMember
);

module.exports = router;
