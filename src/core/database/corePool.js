// 📁 src/core/database/corePool.js
const { Pool } = require('pg');
const { createSafePool } = require('../../shared/database/pgSafe');

// 🧩 Sicherstellen, dass ENV als String gelesen wird
let rawConn = process.env.CORE_DB;

// 🔍 Debug-Ausgabe (temporär)
console.log('🔐 [corePool] CORE_DB (roh):', typeof rawConn, rawConn);

// 🧩 Erzwinge String und dekodiere ggf. URL-Zeichen (%21 → !)
if (rawConn && typeof rawConn !== 'string') {
  rawConn = String(rawConn);
}
try {
  rawConn = decodeURIComponent(rawConn);
} catch (_) {
  // Falls nicht URL-encoded, einfach ignorieren
}

// 🔐 Zentrale Verbindung zur CORE-DB
const corePool = createSafePool({
  connectionString: rawConn.trim(),
  ssl: process.env.PGSSLMODE === 'require'
    ? { rejectUnauthorized: false }
    : false
});

corePool.on('connect', () => console.log('✅ CORE-DB verbunden.'));
corePool.on('error', (err) => console.error('❌ CORE-DB Fehler:', err.message));

module.exports = corePool;
