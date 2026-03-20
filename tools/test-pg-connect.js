#!/usr/bin/env node
require('dotenv').config();

const { getTenantPool } = require('../src/tenant/database/tenantPoolFactory');

(async () => {
  console.log('========== TEST: PG CONNECT ==========\n');

  const slug = process.argv[2] || 'demo';
  console.log(`🔍 Versuche Tenant "${slug}" zu verbinden...\n`);

  let client;

  try {
    const envKey = `TENANT_DB_${slug.toUpperCase()}`;
    const rawConn = process.env[envKey];

    if (!rawConn) {
      throw new Error(`ENV ${envKey} nicht gesetzt.`);
    }

    console.log('📦 ENV-Check:', {
      key: envKey,
      defined: !!rawConn,
      length: rawConn.length
    });

    const pool = getTenantPool(slug);
    client = await pool.connect();

    console.log(`✅ Verbindung zu "${slug}" erfolgreich hergestellt!\n`);

    const res = await client.query(
      'SELECT current_database(), current_user, current_date;'
    );

    console.log('📊 Test-Query Ergebnis:', res.rows[0]);

    client.release();
    console.log(`🔓 Verbindung zu "${slug}" sauber freigegeben.\n`);

  } catch (err) {
    if (client) client.release();
    console.error(`❌ Fehler bei Tenant "${slug}":`, err.message);
    console.error(err.stack);
  } finally {
    process.exit(0);
  }
})();