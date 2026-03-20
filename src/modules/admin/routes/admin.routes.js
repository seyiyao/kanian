'use strict';

const express = require('express');
const router = express.Router();

const { isTenantAuthenticated } = require('@tenant/middleware/tenant-auth.middleware');
const tenantDbMiddleware = require('@tenant/middleware/tenantDb.middleware');

const { adminDashboard } = require('../panel/controllers/admin-panel.controller');

// --------------------------------------------------
// Submodules
// --------------------------------------------------

const auditRoutes = require('../audit/routes/admin-audit-log.routes');
const userRoutes = require('../users/routes/admin-user.routes');
const roleRoutes = require('../roles/routes/admin-role.routes');
const permissionRoutes = require('../permissions/routes/admin-permissions.routes');
const teamRoutes = require('../teams/routes/admin-team.routes');
const teamMembersRoutes = require('../teams/routes/admin-team-members.routes');
const debugRoutes = require('../../debug/routes/debug.routes');


// --------------------------------------------------
// 🔐 Admin Security Layer
// --------------------------------------------------

router.use(
  isTenantAuthenticated,
  tenantDbMiddleware,
  (req, res, next) => {

    const user = req.session?.tenantUser;

    console.log('ADMIN CHECK:', {
      system_role: user?.system_role,
      id: user?.id,
      permissions: user?.permissions
    });
    if (user?.system_role === 'admin') {
      return next();
    }

    return res.status(403).send('Admin only');

  }
);


// --------------------------------------------------
// 🧭 Admin Root (Cockpit)
// --------------------------------------------------

router.get('/', adminDashboard);


// --------------------------------------------------
// 👥 Organisation Domain
// --------------------------------------------------

router.use('/users', userRoutes);

router.use('/roles', roleRoutes);

router.use('/permissions', permissionRoutes);

router.use('/teams', teamRoutes);

router.use('/teams/:id/members', teamMembersRoutes);


// --------------------------------------------------
// 🔐 Security Domain
// --------------------------------------------------

router.use('/audit', auditRoutes);


// --------------------------------------------------
// 🛠 System Domain
// --------------------------------------------------

router.use('/debug', debugRoutes);


module.exports = router;