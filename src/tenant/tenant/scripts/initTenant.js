// src/core/tenant/scripts/initTenant.js
require('dotenv').config();
const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

const dbName = process.argv[2];
if (!dbName) {
  console.error('❌ Bitte Datenbanknamen angeben, z. B.: node initTenant.js kanian_demo');
  process.exit(1);
}

// 🔑 Admin-Connection (Postgres-Superuser, nicht Tenant!)
const adminConnection =
  process.env.POSTGRES_ADMIN || 'postgres://postgres:postgres@localhost:5432/postgres';

(async () => {
  const client = new Client({ connectionString: adminConnection });

  try {
    await client.connect();
    console.log('🚀 Verbunden mit Admin-DB');

    // SQL laden
    const sqlPath = path.resolve(__dirname, '../init/init_full_1_1.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');

    // Direkt gegen Tenant-DB ausführen
    const tenantClient = new Client({
      connectionString: adminConnection.replace(/\/postgres$/, `/${dbName}`)
    });
    await tenantClient.connect();

    console.log(`📥 Initialisiere Tenant-Datenbank "${dbName}"...`);
    await tenantClient.query(sql);
    console.log(`✅ Initialisierung abgeschlossen für ${dbName}`);

    await tenantClient.end();
  } catch (err) {
    console.error('❌ Fehler bei Init:', err.message);
    process.exit(1);
  } finally {
    await client.end();
  }
})();
