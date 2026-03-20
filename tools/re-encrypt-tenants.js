#!/usr/bin/env node
require('dotenv').config();

const { encrypt, decrypt } = require('../src/core/security/crypto');
const corePool = require('../src/core/database/corePool');

(async () => {
  try {
    console.log('🔍 Lade alle Tenants aus Core-Meta-DB...');

    const res = await corePool.query(
      'SELECT id, slug, db_password_enc FROM tenants'
    );

    for (const row of res.rows) {
      const { id, slug, db_password_enc } = row;
      let plain = null;

      try {
        plain = decrypt(db_password_enc);
        console.log(`✅ Tenant ${slug}: altes Passwort entschlüsselt`);
      } catch (err) {
        console.warn(
          `⚠️ Tenant ${slug}: Entschlüsselung fehlgeschlagen (${err.message})`
        );

        plain = process.env.PG_PASSWORD || null;
      }

      if (!plain) continue;

      const newEnc = encrypt(plain);

      await corePool.query(
        'UPDATE tenants SET db_password_enc = $1 WHERE id = $2',
        [newEnc, id]
      );

      console.log(`🔐 Tenant ${slug}: Passwort neu verschlüsselt.`);
    }

    console.log('🎉 Fertig! Alle Tenants aktualisiert.');
    process.exit(0);

  } catch (err) {
    console.error('❌ Fehler beim Re-Encrypt:', err);
    process.exit(1);
  }
})();