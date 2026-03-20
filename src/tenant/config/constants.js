'use strict';

/**
 * =====================================================
 * KANIAN SYSTEM CONSTANTS
 * =====================================================
 *
 * Globale Systemkonstanten
 * - immutable
 * - tenant safe
 * - enterprise stabil
 *
 * IMPORTANT
 * KANIAN besitzt KEIN superadmin.
 * Höchste Rolle im System ist: admin
 *
 * =====================================================
 */


/* =====================================================
   PERMISSIONS (System-Level)
===================================================== */

const PERMISSIONS = Object.freeze({

  MANAGE_USERS: 'manage.users',
  MANAGE_ROLES: 'manage.roles',
  MANAGE_PERMISSIONS: 'manage.permissions',

  VIEW_AUDIT_LOG: 'view.auditlog',

  EXPORT_DATA: 'export.data',
  IMPORT_DATA: 'import.data',

  VIEW_REPORTS: 'view.reports'

});


/* =====================================================
   DEFAULT TENANT SETTINGS
===================================================== */

const DEFAULT_TENANT_SETTINGS = Object.freeze({

  language: 'de',

  timezone: 'Europe/Berlin',

  currency: 'EUR',

  dateFormat: 'DD.MM.YYYY'

});


/* =====================================================
   SYSTEM LIMITS
===================================================== */

const LIMITS = Object.freeze({

  MAX_USERS_FREE: 5,

  MAX_USERS_PRO: 50,

  MAX_USERS_ENTERPRISE: 9999

});


/* =====================================================
   EXPORT
===================================================== */

module.exports = Object.freeze({

  PERMISSIONS,

  DEFAULT_TENANT_SETTINGS,

  LIMITS

});