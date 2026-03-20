// src/core/logger/access-denied.logger.js
// 🔐 Zugriff verweigert Logger
// - Schreibt Datei-Log (lesbar)
// - Schreibt strukturierten Audit-Log
// - UTC-konform
// - Fehler werden explizit an logError gemeldet

const path = require('path');
const fs = require('fs');
const dayjs = require('dayjs');
const { DateTime } = require('luxon');
const { logAudit, logError } = require('@infrastructure/audit/audit-client');
const { EventType } = require('@shared/logging/event-types');

const logDir = path.join(__dirname, '../../logs/access-denied');
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}

/**
 * ⛔ Zugriff verweigert – schreibt in Audit-DB + Logdatei
 */
async function logAccessDenied(user, ip, reason, url = '-', tenant_id = null) {

  // 🔐 UTC verwenden
  const timestamp = DateTime.now().toUTC().toISO();

  const userId = user?.id || null;
  const role = user?.role || 'Gast';
  const tenantSlug = user?.tenantSlug || 'global';
  const effectiveTenantId = tenant_id || user?.tenant_id || null;

  // 📁 Datei-Log (lesbar, nicht revisionsrelevant)
  const entry = `[${timestamp}] ❌ Zugriff verweigert – UserID: ${
    userId || 'Unbekannt'
  } (${role}) – IP: ${ip} – Grund: ${reason}`;

  const filename = path.join(
    logDir,
    `access-${dayjs().format('YYYY-MM')}.log`
  );

  fs.appendFile(filename, entry + '\n', err => {
    if (err) {
      console.error('🚨 Fehler beim Zugriff-Log:', err);
    }
  });

  // 🔐 Audit-Log (nicht blockierend)
  setImmediate(async () => {
    try {

      if (!effectiveTenantId) return;

      await logAudit({
        user: {
          id: userId,
          tenant_id: effectiveTenantId,
          tenantSlug
        },
        tenant_id: effectiveTenantId,
        tenantSlug,
        action: 'ACCESS_DENIED',
        description: reason,
        event_type: EventType.SECURITY_ALERT,
        module: 'Access',
        ip,
        url,
        metadata: {
          reason,
          role
        }
      });

    } catch (err) {

      // 🔴 Fehler explizit an zentrales Audit-Error-System melden
      await logError({
        message: 'ACCESS_DENIED konnte nicht in audit_log geschrieben werden',
        stack: err.stack,
        context: {
          reason,
          userId,
          url,
          tenant_id: effectiveTenantId
        }
      });

      console.error('❌ Zugriff-Log Fehler:', err.message);
    }
  });
}

module.exports = { logAccessDenied };
