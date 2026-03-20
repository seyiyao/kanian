// 📁 src/utils/audit/audit.helper.js
// 🔐 Enterprise Business Audit (non-blocking, fail-safe)

const { logAudit } = require('@infrastructure/audit/audit-client');
const { isUUID } = require('../type.utils');
const logger = require('../../helpers/logger.helper');

async function audit(
  user,
  tenantId,
  tenantSlug,
  action,
  description = '',
  extra = {},
  url = '-',
  moduleName = 'System'
) {
  try {

    // 🔒 Validierung
    if (!tenantId || !isUUID(tenantId)) {
      logger.warn(`Audit übersprungen: tenantId ungültig (${action || 'unknown'})`);
      return;
    }

    if (!action || typeof action !== 'string' || action.trim().length === 0) {
      logger.warn(`Audit übersprungen: action fehlt (${url})`);
      return;
    }

    if (!extra?.event_type) {
      logger.error(`Audit Strukturfehler: event_type fehlt (action=${action})`);
      return;
    }

    // 🔄 Non-blocking Queue
    setImmediate(async () => {

      try {

        // --------------------------------------------------
        // 🌐 IP bestimmen
        // --------------------------------------------------

        let ip =
          extra?.ip ||
          extra?.req?.headers?.['x-forwarded-for'] ||
          extra?.req?.ip ||
          '-';

        if (ip === '::1') ip = '127.0.0.1';
        if (ip.startsWith('::ffff:')) ip = ip.replace('::ffff:', '');
        if (ip.includes(',')) ip = ip.split(',')[0].trim();

        // --------------------------------------------------
        // 📦 Metadata
        // --------------------------------------------------

        const metadata = {
          ...(extra?.metadata || {})
        };

        // --------------------------------------------------
        // 👤 User Kontext
        // --------------------------------------------------

        const begehungen = user?.begehungen || {};

        const auditUser = {
          id: isUUID(user?.id) ? user.id : null,
          email: user?.email || null,
          name: user?.name || null,
          tenant_id: tenantId,
          tenantSlug: tenantSlug || 'system',
          role: begehungen.role || null,
          themes: Array.isArray(begehungen.themes)
            ? begehungen.themes
            : []
        };

        // --------------------------------------------------
        // 🧾 Audit speichern
        // --------------------------------------------------

        await logAudit({
          user: auditUser,
          tenant_id: tenantId,
          tenantSlug: tenantSlug || 'system',

          action: String(action).trim(),
          description: String(description || '').substring(0, 1000),

          event_type: extra.event_type,

          entity: extra?.entity || null,
          entity_id: extra?.entity_id || null,

          metadata,

          before: extra?.before || null,
          after: extra?.after || null,

          ip,
          url,
          module: moduleName
        });

        if (process.env.NODE_ENV !== 'production') {
          logger.info(`🧾 [AUDIT] ${action} – ${description}`);
        }

      } catch (queueErr) {
        logger.error(`Audit Queue Fehler: ${queueErr.message}`);
      }

    });

  } catch (initErr) {
    logger.error(`Audit Init Fehler: ${initErr.message}`);
  }
}

/* ======================================================
   🔄 BACKWARD COMPATIBILITY LAYER
   ====================================================== */

module.exports = audit;
module.exports.audit = audit;
module.exports.log = audit;
module.exports.default = audit;