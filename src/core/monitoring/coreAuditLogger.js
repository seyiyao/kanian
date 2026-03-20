// 📁 src/core/logger/coreAuditLogger.js
require('dotenv').config(); // 🔐 .env laden, BEVOR corePool geladen wird
const { createSafePool } = require('../../shared/database/pgSafe');

// 🧩 CorePool – mit Sicherheit & Fehlerbehandlung
const corePool = createSafePool({
  connectionString: String(process.env.CORE_DB || '').trim(),
  ssl: process.env.PGSSLMODE === 'require'
    ? { rejectUnauthorized: false }
    : false,
});

/**
 * 💾 Zentrale Logging-Funktion für Core-Prozesse
 * schreibt automatisch in core_audit_reports
 */
async function logAudit(status, message, context = {}) {
  const environment = process.env.NODE_ENV || 'development';
  const duration = context.duration || 0;
  const summary = context.summary || '-';
  const safeMsg = String(message || '').substring(0, 2000);

  try {
    await corePool.query(
      `INSERT INTO core_audit_reports 
         (created_at, environment, duration_seconds, fixed_summary, status, message)
       VALUES (NOW(), $1, $2, $3, $4, $5)`,
      [environment, duration, summary, status, safeMsg]
    );

    if (process.env.DEBUG_MODE === 'true') {
      console.log(`🧾 [coreAuditLogger] ${status.toUpperCase()} – ${summary}`);
    }
  } catch (err) {
    console.error('❌ [coreAuditLogger] Fehler beim Eintrag:', err.message);
  }
}

/**
 * 🎯 Komfort-Wrapper für Erfolg & Fehler
 */
const coreAudit = {
  success: (msg, ctx) => logAudit('success', msg, ctx),
  error: (msg, ctx) => logAudit('error', msg, ctx),
};

module.exports = { logAudit, coreAudit };
