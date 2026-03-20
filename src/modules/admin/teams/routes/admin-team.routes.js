const express = require('express');
const router = express.Router();

const teamController = require('../controllers/admin-team.controller');
const teamRolesRoutes = require('./admin-team-roles.routes');
const teamMembersRoutes = require('./admin-team-members.routes');

const {
  isTenantAuthenticated,
  requirePermission
} = require('@tenant/middleware/tenant-auth.middleware');

// Teams Übersicht
router.get('/',
  isTenantAuthenticated,
  requirePermission('admin.panel.view'),
  teamController.teamList
);

router.get('/create/drawer',
  isTenantAuthenticated,
  requirePermission('admin.panel.view'),
  teamController.teamCreateDrawer
);

// Team erstellen
router.post('/',
  isTenantAuthenticated,
  requirePermission('admin.panel.view'),
  teamController.createTeam
);

// Team löschen
router.delete('/:id',
  isTenantAuthenticated,
  requirePermission('admin.panel.view'),
  teamController.deleteTeam
);

// Submodules
router.use('/:id/roles', teamRolesRoutes);
router.use('/:id/members', teamMembersRoutes);

module.exports = router;