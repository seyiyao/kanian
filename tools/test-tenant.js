#!/usr/bin/env node
require('dotenv').config();

const corePool = require('../src/core/database/corePool');
const { decrypt } = require('../src/core/security/crypto');

(async () => {
  try {
    const res = await corePool.query(`
      SELECT slug, db_user, db_password_enc
      FROM tenants
      ORDER BY slug ASC
    `);

    console.log('========== TENANT PASSWORD CHECK ==========');

    for (const row of res.rows) {
      console.log(`\n👤 Tenant: ${row.slug}`);
      console.log(`   DB-User: ${row.db_user}`);
      console.log(`   Enc: ${row.db_password_enc}`);

      try {
        const plain = decrypt(row.db_password_enc);

        console.log(
          `   🔑 Decrypted: "${plain}" (Typ: ${typeof plain}, Länge: ${plain?.length || 0})`
        );

      } catch (err) {
        console.error(`   ❌ Fehler beim Decrypt: ${err.message}`);
      }
    }

    process.exit(0);

  } catch (err) {
    console.error('❌ Test fehlgeschlagen:', err.message);
    process.exit(1);
  }
})();