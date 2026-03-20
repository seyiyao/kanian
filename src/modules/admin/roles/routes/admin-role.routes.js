'use strict';

const express = require('express');
const router = express.Router();

const roleCtrl = require('../controllers/admin-role.controller');
const rolePermCtrl = require('../controllers/admin-role-permissions.controller');

// 🔒 Auth & Rechte
const {
  isTenantAuthenticated,
  requirePermission
} = require('@tenant/middleware/tenant-auth.middleware');

const tenantDbMiddleware =
require('@tenant/middleware/tenantDb.middleware');


// ======================================================
// GLOBAL MIDDLEWARE
// ======================================================

// Login + Tenant DB Client
router.use(
  isTenantAuthenticated,
  tenantDbMiddleware
);


// ======================================================
// ROLE MANAGEMENT
// ======================================================

// Rollenliste
router.get(
  '/',
  requirePermission('admin.roles.manage'),
  roleCtrl.list
);

// Rolle erstellen
router.post(
  '/create',
  requirePermission('admin.roles.manage'),
  roleCtrl.create
);

// Rolle zuweisen
router.post(
  '/assign',
  requirePermission('admin.roles.manage'),
  roleCtrl.assign
);

// Rolle deaktivieren
router.post(
  '/delete',
  requirePermission('admin.roles.manage'),
  roleCtrl.softDelete
);

// Rolle wiederherstellen
router.post(
  '/restore',
  requirePermission('admin.roles.manage'),
  roleCtrl.restore
);


// ======================================================
// LEGACY PERMISSION PAGE (bleibt als Fallback)
// ======================================================

router.get(
  '/:id/permissions',
  requirePermission('admin.permissions.view'),
  roleCtrl.showPermissions
);

router.post(
  '/permissions/save',
  requirePermission('admin.permissions.manage'),
  roleCtrl.savePermissions
);


// ======================================================
// ENTERPRISE PERMISSION DRAWER
// ======================================================

// Drawer laden
router.get(
  '/:id/permissions/drawer',
  requirePermission('admin.roles.manage'),
  rolePermCtrl.getRolePermissionsDrawer
);

// Drawer speichern
router.post(
  '/:id/permissions/update',
  requirePermission('admin.roles.manage'),
  rolePermCtrl.updateRolePermissions
);


// ======================================================
// EXPORT
// ======================================================

router.get(
  '/export',
  requirePermission('admin.roles.manage'),
  roleCtrl.exportRoles
);


module.exports = router;