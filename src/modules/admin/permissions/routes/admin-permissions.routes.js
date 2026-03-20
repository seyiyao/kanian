'use strict';

const express = require('express');
const router = express.Router();

const {
  isTenantAuthenticated,
  requirePermission
} = require('@tenant/middleware/tenant-auth.middleware');

const ctrl = require('../controllers/admin-permissions.controller');

/**
 * 🔐 System Permission Registry
 *
 * Read-Only Übersicht aller Permission Keys
 * (nur für Admins mit manage-Recht)
 */
router.get('/',
  isTenantAuthenticated,
  requirePermission('admin.permissions.manage'),
  ctrl.permissionAdminView
);

module.exports = router;