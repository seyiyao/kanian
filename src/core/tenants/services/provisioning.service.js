// 📂 src/core/admin/tenants/services/provisioning.service.js
const { createSafePool } = require('@shared/database/pgSafe');
const corePool = require('@core/database/corePool');
const { logAudit } = require('@infrastructure/audit/audit-client');
const bcrypt = require('bcrypt');

async function provisionTenant({ tenantId, name, contact_email, slug }) {
  console.log(`🚀 Provisioniere Tenant "${name}" (${slug})...`);

  const dbName = `tenant_${slug.replace(/[^a-z0-9_]/gi, '').toLowerCase()}`;
  const dbUser = `${slug}_user`;
  const dbPassword = Math.random().toString(36).slice(2, 12);

  try {
    // 1️⃣ DB + User anlegen
    await corePool.query(`CREATE DATABASE ${dbName}`);
    await corePool.query(`CREATE USER ${dbUser} WITH PASSWORD '${dbPassword}'`);
    await corePool.query(`GRANT ALL PRIVILEGES ON DATABASE ${dbName} TO ${dbUser}`);

    // Core-DB updaten
await corePool.query(
  'UPDATE tenants SET db_name=$1, db_user=$2, db_password_enc=$3 WHERE id=$4',
  [dbName, dbUser, dbPassword, tenantId]
);


    // 2️⃣ Schema migrieren
    const tenantPool = createSafePool({
      host: process.env.DB_HOST || 'localhost',
      user: dbUser,
      password: dbPassword,
      database: dbName,
      port: 5432,
      ssl: process.env.PGSSLMODE === 'require'
        ? { rejectUnauthorized: false }
        : false
    });

    const client = await tenantPool.connect();

    await client.query(`
      CREATE EXTENSION IF NOT EXISTS "pgcrypto";

      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'user',
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);

    // 3️⃣ Superadmin erstellen
    const hashedPw = await bcrypt.hash('changeme123', 12);
    await client.query(
      'INSERT INTO users (email, password, role) VALUES ($1, $2, \'superadmin\')',
      [contact_email, hashedPw]
    );

    client.release();

    // 4️⃣ Audit
    await logAudit({
      tenant_id: tenantId,
      tenantSlug: slug,
      action: '🏗️ Tenant provisioniert',
      module: 'Provisioning',
      description: `DB: ${dbName}, User: ${dbUser}`,
      metadata: { dbName, dbUser }
    });

    console.log(`✅ Provisionierung abgeschlossen für ${slug}`);
  } catch (err) {
    console.error(`❌ Provisionierung fehlgeschlagen für ${slug}:`, err.message);
    throw err;
  }
}

module.exports = { provisionTenant };
