// scripts/db-healthcheck.js
require('dotenv').config();
const { Pool } = require('pg');

const centralPool = new Pool({
  connectionString: process.env.CENTRAL_DATABASE_URL,
});

async function getAllTenants() {
  const res = await centralPool.query(
    'SELECT slug FROM tenants WHERE is_active = true'
  );
  return res.rows.map(r => r.slug);
}

function createTenantPool(slug) {
  const envKey = `TENANT_DB_${slug.toUpperCase()}`;
  const connectionString = process.env[envKey];

  if (!connectionString) {
    throw new Error(`Keine DB-Config für ${envKey}`);
  }

  return new Pool({ connectionString });
}

async function checkTenant(slug) {
  console.log(`\n🔍 Prüfe Tenant: "${slug}"`);

  try {
    const pool = createTenantPool(slug);
    const client = await pool.connect();

    const db = await client.query('SELECT current_database() AS db');
    console.log(`✅ DB aktiv: ${db.rows[0].db}`);

    const tableCheck = await client.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'asset_catalog'
    `);

    if (tableCheck.rows.length > 0) {
      console.log(
        `📦 Tabelle "asset_catalog" ok (${tableCheck.rows.length} Spalten).`
      );
    } else {
      throw new Error('❌ Tabelle "asset_catalog" fehlt!');
    }

    try {
      const viewCheck = await client.query(
        'SELECT * FROM view_asset_catalog LIMIT 1'
      );
      console.log('👁️ View "view_asset_catalog" ok.');
    } catch (err) {
      console.warn(`⚠️ View-Check fehlgeschlagen: ${err.message}`);
    }

    client.release();
    await pool.end();

    return true;

  } catch (err) {
    console.error(`❌ Fehler bei Tenant "${slug}":`, err.message);
    return false;
  }
}

(async () => {
  try {
    const tenants = await getAllTenants();
    console.log(`\n🏢 ${tenants.length} aktive Tenants gefunden.`);

    let allOk = true;

    for (const slug of tenants) {
      const ok = await checkTenant(slug);
      if (!ok) allOk = false;
    }

    await centralPool.end();

    if (allOk) {
      console.log('\n✅ Alle Tenants erfolgreich geprüft.');
      process.exit(0);
    } else {
      console.error('\n❌ Mindestens ein Tenant ist fehlerhaft.');
      process.exit(1);
    }

  } catch (err) {
    console.error('❌ Schwerer Fehler beim Healthcheck:', err.message);
    process.exit(2);
  }
})();