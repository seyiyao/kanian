const express = require('express');
const router = express.Router({ mergeParams: true });

const controller =
require('../controllers/admin-team-roles.controller');

const {
  isTenantAuthenticated,
  requirePermission
} =
require('@tenant/middleware/tenant-auth.middleware');


// Drawer laden

router.get('/drawer',

  isTenantAuthenticated,
  requirePermission('admin.panel.view'),

  controller.editTeamRoles
);


// Rollen speichern

router.post('/',

  isTenantAuthenticated,
  requirePermission('admin.panel.view'),

  controller.saveTeamRoles
);

module.exports = router;