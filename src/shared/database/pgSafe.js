// 📁 src/shared/database/pgSafe.js
const { Pool } = require('pg');

/**
 * 🛡️ Bereinigt Konfigurationen für sichere PostgreSQL-Verbindungen.
 *  - Erzwingt, dass Passwort & Connection-String immer Strings sind.
 *  - Verhindert: SASL "client password must be a string"
 *  - Fügt sinnvolle Defaults hinzu.
 */
function safeConfig(config = {}) {
  const clean = { ...config };

  // 🔒 Connection-String immer String
  if (clean.connectionString) {
    clean.connectionString = String(clean.connectionString).trim();
  }

  // 🔒 Passwort immer String (wenn einzeln angegeben)
  if (clean.password !== undefined && clean.password !== null) {
    clean.password = String(clean.password).trim();
  }

  // 🧩 Defaults
  clean.max = clean.max || 10;
  clean.idleTimeoutMillis = clean.idleTimeoutMillis || 30000;
  clean.connectionTimeoutMillis = clean.connectionTimeoutMillis || 10000;

  return clean;
}

/**
 * 🔌 Erstellt einen sicheren PostgreSQL-Pool
 *  - Wird in corePool.js & tenants.js verwendet
 */
function createSafePool(config = {}) {
  const safe = safeConfig(config);
  const pool = new Pool(safe);

  pool.on('connect', () => {
    if (process.env.DEBUG_MODE === 'true') {
      console.log(`✅ [pgSafe] DB-Verbindung aktiv (${safe.database || safe.connectionString})`);
    }
  });

  pool.on('error', (err) => {
    console.error('❌ [pgSafe] Pool-Fehler:', err.message);
  });

  return pool;
}

module.exports = { createSafePool, safeConfig };
