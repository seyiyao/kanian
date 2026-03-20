#!/usr/bin/env node
require('dotenv').config();

const corePool = require('../src/core/database/corePool');
const { decrypt } = require('../src/core/security/crypto');

(async () => {
  try {
    console.log('🔍 Lade alle aktiven Tenants aus CORE-DB...');

    const res = await corePool.query(`
      SELECT slug, db_user AS user, db_name, db_password_enc
      FROM tenants
      WHERE is_active = true
      ORDER BY slug ASC
    `);

    if (res.rowCount === 0) {
      console.warn('⚠️ Keine aktiven Tenants gefunden!');
      process.exit(0);
    }

    for (const row of res.rows) {
      let password = null;

      try {
        password = decrypt(row.db_password_enc);

        if (typeof password !== 'string') {
          console.error(`❌ Tenant ${row.slug}: Passwort ist kein String!`, {
            type: typeof password,
            value: password
          });
          password = String(password);
        }

        password = password.trim();

        if (password.startsWith('"') && password.endsWith('"')) {
          console.warn(`⚠️ Tenant ${row.slug}: Passwort hatte Quotes → bereinigt`);
          password = password.slice(1, -1).trim();
        }

        console.log(`\n✅ Tenant "${row.slug}" OK`);
        console.log('   → user:', row.user);
        console.log('   → db:', row.db_name);
        console.log('   → passwordType:', typeof password);
        console.log('   → passwordLength:', password.length);
        console.log('   → passwordPreview:', password.substring(0, 3) + '***');

      } catch (err) {
        console.error(`\n❌ Fehler bei Tenant "${row.slug}":`, err.message);
      }
    }

    process.exit(0);

  } catch (err) {
    console.error('❌ Fehler beim Test:', err.message);
    process.exit(1);
  }
})();