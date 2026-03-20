require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { DateTime } = require('luxon');
const { Pool } = require('pg');
const { migrate } = require('../src/core/database/migrate');

const CORE_DB_URL = process.env.CORE_DB;
const MIGRATION_LOG_DIR = path.resolve(__dirname, '../logs/migrations');

function createTenantPool(slug) {
  const envKey = `TENANT_DB_${slug.toUpperCase()}`;
  const connectionString = process.env[envKey];

  if (!connectionString) {
    throw new Error(`Keine DB-Config für ${envKey}`);
  }

  return new Pool({ connectionString });
}

async function getAllTenants() {
  const corePool = new Pool({ connectionString: CORE_DB_URL });

  const { rows } = await corePool.query(
    'SELECT slug FROM tenants WHERE is_active = true'
  );

  await corePool.end();

  return rows;
}

async function runMigration(slug) {
  console.log(`🔄 Starte Tenant-Migration: ${slug}`);

  const pool = createTenantPool(slug);
  const client = await pool.connect();

  try {
    await migrate(slug, client);

    console.log(`✅ Tenant-Migration erfolgreich für ${slug}`);
    return { slug, status: 'success' };

  } catch (err) {
    console.error(
      `❌ Tenant-Migration fehlgeschlagen für ${slug}:`,
      err.message
    );
    return { slug, status: 'failed', error: err.message };

  } finally {
    client.release();
    await pool.end();
  }
}

(async () => {
  const slug = process.argv[2];
  const tenants = slug ? [{ slug }] : await getAllTenants();

  const results = [];

  for (const t of tenants) {
    const res = await runMigration(t.slug);
    results.push(res);
  }

  fs.mkdirSync(MIGRATION_LOG_DIR, { recursive: true });

  const timestamp = DateTime.now().toFormat('yyyy-LL-dd_HH-mm');
  const logFile = path.join(
    MIGRATION_LOG_DIR,
    `migration_${timestamp}.json`
  );

  fs.writeFileSync(logFile, JSON.stringify(results, null, 2));

  console.log(`📑 Migration-Report gespeichert: ${logFile}`);
})();