'use strict';

const express = require('express');
const { validationResult } = require('express-validator');

const router = express.Router();

const {
  isTenantAuthenticated,
  requirePermission
} = require('@tenant/middleware/tenant-auth.middleware');

const {
  validateCreateUser,
  validateChangeRole,
  validateDeleteUser,
  validateResetPassword
} = require('../validators/admin-user.validator');


// ======================================================
// CONTROLLERS
// ======================================================

const userListController =
require('../controllers/user-list.controller');

const userCreateController =
require('../controllers/user-create.controller');

const userRoleController =
require('../controllers/user-role.controller');

const userDeleteController =
require('../controllers/user-delete.controller');

const userResetPasswordController =
require('../controllers/user-reset-password.controller');

const userApiController =
require('../controllers/admin-user.controller'); // legacy functions

const roleDrawerController =
require('../controllers/admin-user-role.controller');


// ⬅️ Teams Router
const userTeamsRoutes =
require('../../teams/routes/admin-team-roles.routes');


// ======================================================
// VALIDATION HELPER
// ======================================================

function handleValidationErrors(req, res, next, redirectPath) {

  const errors = validationResult(req);

  if (!errors.isEmpty()) {

    const msg = errors.array()[0].msg;

    if (redirectPath) {

      req.session.message = { type: 'error', text: msg };

      return req.session.save(() => res.redirect(redirectPath));

    }

    return res.status(400).json({
      errors: errors.array()
    });

  }

  next();

}


// ======================================================
// 👥 USER LIST
// ======================================================

router.get('/',
  isTenantAuthenticated,
  requirePermission('admin.panel.view'),
  userListController.userList
);

// ======================================================
// ➕ CREATE USER DRAWER
// ======================================================

router.get('/create/drawer',
  isTenantAuthenticated,
  requirePermission('admin.panel.view'),
  userCreateController.getCreateUserDrawer
);

router.post('/create',
  isTenantAuthenticated,
  requirePermission('admin.panel.view'),
  validateCreateUser,
  (req, res, next) =>
    handleValidationErrors(req, res, next, '/admin/users'),
  userCreateController.createUser
);


// ======================================================
// 🔧 ROLE DRAWER
// ======================================================

router.get('/:id/roles/drawer',
  isTenantAuthenticated,
  requirePermission('admin.panel.view'),
  roleDrawerController.getRoleDrawer
);

// ======================================================
// 🔐 PASSWORD DRAWER
// ======================================================

router.get('/:id/reset-password/drawer',
  isTenantAuthenticated,
  requirePermission('admin.panel.view'),
  userResetPasswordController.getResetPasswordDrawer
);

// ======================================================
// 🗑️ DELETE DRAWER
// ======================================================

router.get('/:id/delete/drawer',
  isTenantAuthenticated,
  requirePermission('admin.panel.view'),
  userDeleteController.getDeleteDrawer
);

// ======================================================
// 🔄 CHANGE ROLE
// ======================================================

router.post('/change-role',
  isTenantAuthenticated,
  requirePermission('admin.panel.view'),
  validateChangeRole,
  (req, res, next) =>
    handleValidationErrors(req, res, next, '/admin/users'),
  userRoleController.changeRole
);


// ======================================================
// 🗑️ DELETE USER
// ======================================================

router.post('/delete',
  isTenantAuthenticated,
  requirePermission('admin.panel.view'),
  validateDeleteUser,
  (req, res, next) =>
    handleValidationErrors(req, res, next, '/admin/users'),
  userDeleteController.deleteUser
);


// ======================================================
// 🔐 RESET PASSWORD
// ======================================================

router.post('/reset-password',
  isTenantAuthenticated,
  requirePermission('admin.panel.view'),
  validateResetPassword,
  (req, res, next) =>
    handleValidationErrors(req, res, next, '/admin/users'),
  userResetPasswordController.resetPassword
);


// ======================================================
// 🔍 API USER
// ======================================================
router.get('/api/:id',
  isTenantAuthenticated,
  requirePermission('admin.users.view'),
  userApiController.getUserById
);

// ======================================================
// 👥 USER TEAMS
// ======================================================

router.use('/:id/teams',
  isTenantAuthenticated,
  requirePermission('admin.panel.view'),
  userTeamsRoutes
);


module.exports = router;