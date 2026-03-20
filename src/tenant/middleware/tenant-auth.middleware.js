'use strict';

const { hasPermission } = require('@utils/rbac/permissions.helper');
const { renderUnauthorized } = require('@utils/render.util');
const { requirePermission } = require('./permission.middleware');

/* ─────────────────────────────────────────────
   🔑 Tenant-Authentifizierung
──────────────────────────────────────────── */
function isTenantAuthenticated(req, res, next) {

  const user = req.session?.tenantUser;

  if (!user) {
    return res.redirect('/auth/login');
  }

  req.tenantUser = user;

  return next();

}

/* ─────────────────────────────────────────────
   🔒 Mehrere Permissions prüfen (Tenant)
──────────────────────────────────────────── */
function requireAnyPermission(permissions = []) {

  return (req, res, next) => {

    const user = req.tenantUser;
    if (!user) {
      return res.redirect('/auth/login');
    }

    const allowed = permissions.some(p => hasPermission(user, p));

    if (allowed) {
      return next();
    }

    return renderUnauthorized(
      res,
      'Zugriff verweigert',
      `🚫 Eine dieser Berechtigungen ist erforderlich: ${permissions.join(', ')}`
    );

  };

}

/* ─────────────────────────────────────────────
   📚 Kapitel-Zugriff
──────────────────────────────────────────── */
function chapterAccessControl(req, res, next) {

  return requirePermission(
    `chapter.${req.params.chapter}.access`
  )(req, res, next);

}

/* ─────────────────────────────────────────────
   🚫 Admin darf nur Admin-Bereich betreten
   Enterprise Hardened
──────────────────────────────────────────── */

function blockAdminFromModules(req, res, next) {

  const user = req.tenantUser;

  if (!user) return next();

  if (user.system_role !== 'admin') {
    return next();
  }

  const url = req.originalUrl;

  // erlaubte Bereiche
  if (
    url.startsWith('/admin') ||
    url.startsWith('/auth') ||
    url.startsWith('/logout') ||
    url.startsWith('/api/admin')
  ) {
    return next();
  }

  // statische Dateien erlauben
  if (
    url.startsWith('/css') ||
    url.startsWith('/js') ||
    url.startsWith('/images') ||
    url.startsWith('/vendor') ||
    url === '/favicon.ico'
  ) {
    return next();
  }

  return res.redirect('/admin');

}

/* ─────────────────────────────────────────────
   📊 Audit-Log Zugriff
──────────────────────────────────────────── */
function allowAuditLogAccess(req, res, next) {

  return requireAnyPermission([
    'auditlogs.view',
    'admin.panel.view'
  ])(req, res, next);

}

module.exports = {
  isTenantAuthenticated,
  requirePermission,
  requireAnyPermission,
  chapterAccessControl,
  blockAdminFromModules,
  allowAuditLogAccess
};