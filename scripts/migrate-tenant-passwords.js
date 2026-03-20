#!/usr/bin/env node
require('dotenv').config();
const { Client } = require('pg');
const { encrypt } = require('../src/core/security/crypto');

const CORE_DB = process.env.CORE_DB;

(async () => {
  const client = new Client({ connectionString: CORE_DB });
  await client.connect();

  try {
    const res = await client.query('SELECT id, slug, db_password_enc FROM tenants');
    for (const row of res.rows) {
      const { id, slug, db_password_enc } = row;

      // Überspringen, wenn Wert schon wie AES aussieht (":" trennt IV und Payload)
      if (db_password_enc && db_password_enc.includes(':')) {
        console.log(`⚡ Tenant "${slug}" bereits verschlüsselt, überspringe...`);
        continue;
      }

      if (!db_password_enc) {
        console.warn(`⚠️ Tenant "${slug}" hat KEIN Passwort, überspringe...`);
        continue;
      }

      const encrypted = encrypt(db_password_enc);
      await client.query(
        'UPDATE tenants SET db_password_enc = $1, updated_at = now() WHERE id = $2',
        [encrypted, id]
      );
      console.log(`✅ Tenant "${slug}" Passwort verschlüsselt.`);
    }
  } catch (err) {
    console.error('❌ Migration fehlgeschlagen:', err.message);
  } finally {
    await client.end();
  }
})();
