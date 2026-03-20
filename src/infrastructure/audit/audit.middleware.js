// 📁 src/tenant/middleware/audit.middleware.js
// 🔐 ACCESS-Logging Middleware (kein Business-Audit)
// - Trennt System-Logging sauber vom revisionssicheren Audit
// - UTC-konform
// - Keine fachlichen Snapshots
// - Kein CREATE/UPDATE/DELETE-Audit auf HTTP-Ebene

const { logAction } = require('@infrastructure/audit/audit-client');
const { isAuditAllowed } = require('@infrastructure/audit/audit.config');
const { DateTime } = require('luxon');

/**
 * 🧠 Zentrale Middleware: ACCESS Logger
 * - Loggt nur Zugriff (kein Business-Audit)
 * - DSGVO-konform
 * - Nicht revisionsrelevant
 */
function auditLogger(req, res, next) {
  try {
    const { method, originalUrl: url, ip } = req;

    if (!isAuditAllowed(method, url)) return next();

    const userId = req.session?.user?.id || null;
    const tenantId =
      req.session?.tenant_id ||
      req.session?.user?.tenant_id ||
      req.tenant_id ||
      null;

    const tenantSlug =
      req.session?.user?.tenantSlug ||
      req.tenantSlug ||
      'system';

    if (!tenantId) return next();

    const user = {
      id: userId,
      tenant_id: tenantId,
      tenantSlug
    };

    // 🔐 UTC Timestamp
    const timestamp = DateTime.now().toUTC().toISO();

    // 🔐 ACCESS Logging (kein Business-Audit!)
    logAction({
      action: `[ACCESS] ${method} ${url}`,
      user,
      tenant_id: tenantId,
      ip: req.headers['x-forwarded-for'] || ip,
      url,
      description: `HTTP ${method} ${url}`,
      event_type: 'ACCESS',
      metadata: {
        method,
        url,
        statusCode: res.statusCode,
        userAgent: req.headers['user-agent'] || '',
        ip: req.headers['x-forwarded-for'] || ip,
        timestamp
      }
    });

    next();

  } catch (err) {
    console.error('❌ [ACCESS-Middleware] Fehler:', err.message);
    next();
  }
}

module.exports = auditLogger;
