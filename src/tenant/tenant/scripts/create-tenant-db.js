// src/core/tenant/scripts/create-tenant-db.js
require('dotenv').config();

const { createTenantDb, runInitSql } = require('../services/initTenantDb.service');
const path = require('path');
const { Client } = require('pg');
const { encrypt } = require('../../utils/crypto'); // 🔑 AES-Encrypt nutzen

// Argument: Datenbankname (z. B. "kanian_kunde_a")
const dbName = process.argv[2];
const adminConnection =
  process.env.POSTGRES_ADMIN || 'postgres://postgres:postgres@localhost:5432/postgres';

if (!dbName) {
  console.error('❌ Bitte gib einen Datenbanknamen an:');
  console.error('👉 Beispiel: node src/core/tenant/scripts/create-tenant-db.js kanian_kunde_a');
  process.exit(1);
}

(async () => {
  try {
    console.log(`📦 Erstelle Tenant-Datenbank "${dbName}"...`);
    await createTenantDb(dbName, adminConnection);

    // Init-SQL ausführen
    const initPath = path.resolve(__dirname, '../init/initTenantDb.sql');
    console.log('📥 Führe Initial-SQL aus...');
    await runInitSql(dbName, initPath, adminConnection);

    // Slug aus DB-Namen ableiten
    const slug = dbName.replace(/^kanian_/, '');

    // Verbindung zur Core-DB (zentral)
    const adminClient = new Client({ connectionString: adminConnection });
    await adminClient.connect();

    // Tenant-DB Verbindungsdaten
    const host = process.env.DB_HOST || 'localhost';
    const user = process.env.DB_USER || 'postgres';
    const password = process.env.DB_PASSWORD || 'postgres';

    // 🔒 Passwort verschlüsseln (AES-256, siehe utils/crypto.js)
    const encryptedPassword = encrypt(password);

    // Tenant registrieren
    await adminClient.query(
      `
      INSERT INTO tenants (
        name, slug, db_name, host, db_user, db_password_enc, secret_ref, is_active
      )
      VALUES ($1, $2, $3, $4, $5, $6, NULL, true)
      ON CONFLICT (slug) DO NOTHING
    `,
      [`Mandant ${slug}`, slug, dbName, host, user, encryptedPassword]
    );

    await adminClient.end();
    console.log(`✅ Mandant '${slug}' erfolgreich registriert (Passwort verschlüsselt gespeichert).`);
  } catch (err) {
    console.error('❌ Fehler beim Erstellen des Tenants:', err.message);
    process.exit(1);
  }
})();
