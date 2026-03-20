// 📁 src/core/admin/services/provisioning.service.js
const corePool = require('../../database/corePool');
const format = require('pg-format');
const { encrypt, generateSecurePassword } = require('../../security/crypto');

/**
 * 🧩 Legt neue Tenant-DB + User an und speichert Credentials sicher verschlüsselt
 */
async function provisionTenant({ slug, host = 'localhost', db_name, db_user }) {
  if (!slug || !db_name || !db_user) throw new Error('Fehlende Parameter beim Tenant-Provisioning');

  const password = generateSecurePassword(20);
  const encryptedPw = encrypt(password);

  const client = await corePool.connect();
  try {
    await client.query('BEGIN');

    // 🧱 Sichere DDL mit pg-format (keine SQLi möglich)
    await client.query(format('CREATE DATABASE %I', db_name));
    await client.query(format('CREATE USER %I WITH ENCRYPTED PASSWORD %L', db_user, password));
    await client.query(format('GRANT ALL PRIVILEGES ON DATABASE %I TO %I', db_name, db_user));

    // 🧾 Credentials verschlüsselt in CORE-DB speichern
    await client.query(
      `
      INSERT INTO tenants (slug, db_name, host, db_user, db_password_enc, is_active)
      VALUES ($1, $2, $3, $4, $5, true)
      `,
      [slug, db_name, host, db_user, encryptedPw]
    );

    await client.query('COMMIT');
    console.log(`✅ Tenant "${slug}" bereitgestellt und Passwort verschlüsselt gespeichert.`);
    return { slug, db_name, db_user, password };
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Fehler beim Provisioning:', err.message);
    throw err;
  } finally {
    client.release();
  }
}

/**
 * ⚙️ Migration: vorhandene Tenants nachträglich verschlüsseln
 */
async function migrateLegacyPasswords() {
  const res = await corePool.query(
    'SELECT id, db_password_enc FROM tenants WHERE db_password_enc NOT LIKE \'enc:%\''
  );

  for (const t of res.rows) {
    if (!t.db_password_enc) continue;
    const newVal = encrypt(t.db_password_enc);
    await corePool.query(
      'UPDATE tenants SET db_password_enc=$1 WHERE id=$2',
      [newVal, t.id]
    );
    console.log(`🔐 Tenant #${t.id} migriert.`);
  }

  console.log(`✅ Migration abgeschlossen (${res.rowCount} Einträge geprüft).`);
}

module.exports = { provisionTenant, migrateLegacyPasswords };
