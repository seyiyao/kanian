// src/scripts/test-audit-log.js

require('dotenv').config(); // ENV laden
const { Pool } = require('pg');
const { logAudit } = require('@infrastructure/audit/audit-client');
const { v4: uuidv4 } = require('uuid');

// 🔧 PostgreSQL-Verbindung aus .env
const pool = new Pool({
  connectionString: process.env.TENANT_DB_DEMO,  ssl: false
});

(async () => {
  const pgClient = await pool.connect();

  try {
    const testUser = {
      id: uuidv4(), // Gültige UUID
      name: 'Test Debugger',
      email: 'debug@example.com',
      tenantSlug: 'global'
    };

    await logAudit({
      user: testUser,
      action: 'TEST_LOG_EINTRAG_MANUELL',
      module: 'DebugTool',
      ip: '127.0.0.1',
      url: '/debug/manual-log',
      description: 'Manuell generierter Audit-Testeintrag',
      event_type: 'DEBUG_INSERT',
      pgClient
    });

    console.log('✅ Testeintrag geschrieben!');

    const check = await pgClient.query('SELECT * FROM audit_log ORDER BY timestamp DESC LIMIT 1');
    console.table(check.rows);

  } catch (err) {
    console.error('❌ Fehler beim Testlog:', err.message);
  } finally {
    pgClient.release();
    process.exit();
  }
})();
