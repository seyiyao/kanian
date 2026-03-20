// 📁 src/utils/logging.util.js
// 🌍 Einheitliches Logging & Audit-Interface (für alle Module nutzbar)

const audit = require('./audit.helper');
const actions = require('./audit.actions');

/**
 * Zentraler Log-Wrapper
 * @param {Object} opts - Logdaten
 * @param {string} opts.type - 'INFO' | 'ERROR' | 'AUDIT'
 * @param {string} opts.entity - z. B. 'bestellung'
 * @param {string} opts.action - Audit-Key oder freie Aktion
 * @param {Object} opts.user - { id, tenant_id, tenantSlug }
 * @param {Object} [opts.meta] - Zusatzinfos
 * @param {Object} [opts.pgClient] - optionaler pgClient (für transaktionale Logs)
 */
exports.logEvent = async ({
  type = 'INFO',
  entity = 'system',
  action = 'UNKNOWN',
  user = {},
  meta = {},
  pgClient = null
}) => {
  try {
    const tenantId = user.tenant_id || user.tenantId;
    const tenantSlug = user.tenantSlug || 'system';

    const description = `[${entity.toUpperCase()}] ${action}`;
    const metadata = { ...meta, ts: new Date().toISOString(), user: user.id };

    // 📜 1. In Console loggen (non-prod)
    if (process.env.NODE_ENV !== 'production') {
      console.log(`🧾 [${type}] ${description}`, metadata);
    }

    // 🔐 2. In Audit-Tabelle schreiben (nur bei AUDIT / sicherheitsrelevant)
    if (type === 'AUDIT' && tenantId) {
      await audit(
        user.id,
        tenantId,
        tenantSlug,
        action,
        description,
        metadata,
        meta.url || null
      );
    }

    // 📥 3. Optional in dedizierter Log-Tabelle (z. B. system_log)
    if (pgClient && type !== 'AUDIT') {
      await pgClient.query(
        `INSERT INTO system_log (log_type, entity, action, user_id, tenant_id, details, created_at)
         VALUES ($1,$2,$3,$4,$5,$6,NOW())`,
        [type, entity, action, user.id || null, tenantId || null, JSON.stringify(metadata)]
      );
    }
  } catch (err) {
    console.error('❌ [logEvent] Fehler:', err.message);
  }
};

// 🔧 Exportiere die Standard-Aktionsliste mit
exports.actions = actions;
