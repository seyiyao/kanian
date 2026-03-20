// 📁 src/core/utils/coreAuditLogger.js
const corePool = require('../database/corePool');

/**
 * 💾 Zentrale Logging-Funktion für Core-Prozesse
 * schreibt automatisch in core_audit_reports
 */
async function logAudit(status, message, context = {}) {
  const environment = process.env.NODE_ENV || 'development';
  const duration = context.duration || 0;
  const summary = context.summary || '-';
  const safeMsg = String(message).substring(0, 2000);

  try {
    await corePool.query(
      `INSERT INTO core_audit_reports 
         (created_at, environment, duration_seconds, fixed_summary, status, message)
       VALUES (NOW(), $1, $2, $3, $4, $5)`,
      [environment, duration, summary, status, safeMsg]
    );

    if (process.env.NODE_ENV !== 'production') {
      console.log(`🧾 [coreAuditLogger] ${status.toUpperCase()} – ${summary}`);
    }
  } catch (err) {
    console.error('❌ [coreAuditLogger] Fehler beim Eintrag:', err.message);
  }
}

/**
 * Convenience-Wrapper
 */
const coreAudit = {
  success: (msg, ctx) => logAudit('success', msg, ctx),
  error: (msg, ctx) => logAudit('error', msg, ctx)
};

module.exports = { logAudit, coreAudit };
