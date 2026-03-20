'use strict';

require('dotenv').config();

const { Client } = require('pg');
const bcrypt = require('bcrypt');

const { SYSTEM_IDS } = require('../../config/constants');
const { decrypt } = require('../../utils/crypto');
const { getTenantBySlug } = require('../tenants');

const slug = process.argv[2];
const newPassword =
  process.argv[3] || process.env.SUPERADMIN_DEFAULT_PASSWORD;

if (!slug) {
  console.error('❌ Bitte Tenant-Slug angeben.');
  console.error(
    '   Beispiel: node src/tenant/tenant/scripts/reset-superadmin-password.js demo "NeuesPasswort123!"'
  );
  process.exit(1);
}

if (!newPassword) {
  console.error(
    '❌ Kein neues Passwort angegeben (CLI-Argument oder SUPERADMIN_DEFAULT_PASSWORD in .env).'
  );
  process.exit(1);
}

if (!SYSTEM_IDS.SUPERADMIN_USER_ID) {
  console.error(
    '❌ SYSTEM_IDS.SUPERADMIN_USER_ID fehlt (in .env definieren).'
  );
  process.exit(1);
}

(async () => {
  let client;

  try {
    // 🔎 Tenant in Core-DB suchen
    const tenant = await getTenantBySlug(slug);
    if (!tenant) {
      throw new Error(`Tenant "${slug}" nicht gefunden.`);
    }

    // 🔓 Verbindung zur Tenant-DB herstellen
    client = new Client({
      host: tenant.host,
      database: tenant.db_name,
      user: tenant.user,
      password: decrypt(tenant.db_password_enc),
      port: process.env.DB_PORT || 5432,
      ssl:
        process.env.PGSSLMODE === 'require'
          ? { rejectUnauthorized: false }
          : false
    });

    await client.connect();
    console.log(`🚀 Verbunden mit Tenant-DB: ${tenant.db_name}`);

    // 🔐 Passwort hashen
    const hash = await bcrypt.hash(newPassword, 12);

    // 🔄 Update Superadmin
    const result = await client.query(
      `
      UPDATE users
      SET password = $1,
          must_change_pw = false,
          twofa_secret = NULL,
          twofa_verified = false,
          updated_at = NOW()
      WHERE id = $2
      RETURNING email
      `,
      [hash, SYSTEM_IDS.SUPERADMIN_USER_ID]
    );

    if (result.rowCount === 0) {
      console.error('❌ Superadmin-User nicht gefunden.');
      process.exit(1);
    }

    console.log(
      `✅ Passwort erfolgreich zurückgesetzt für: ${result.rows[0].email}`
    );
  } catch (err) {
    console.error('❌ Fehler beim Zurücksetzen:', err.message);
    process.exit(1);
  } finally {
    if (client) {
      await client.end();
    }
  }
})();