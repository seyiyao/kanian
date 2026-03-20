// src/core/logger/audit.config.js

/**
 * Dynamisch entscheidet, ob eine Route auditiert werden soll.
 * Auditiert werden:
 * - alle schreibenden Requests (POST, PUT, PATCH, DELETE)
 * - außer bekannte statische/irrelevante Pfade
 */

const IGNORED_PATHS = [
  '/css/', '/js/', '/img/', '/fonts/', '/uploads/', '/logs/',
  '/api/health', '/favicon.ico', '/api/log-client-action', '/api/ping'
];

const AUDIT_METHODS = ['POST', 'PUT', 'PATCH', 'DELETE'];

function isAuditAllowed(method, url) {
  if (!AUDIT_METHODS.includes(method)) return false;
  return !IGNORED_PATHS.some(p => url.startsWith(p));
}

module.exports = { isAuditAllowed };
