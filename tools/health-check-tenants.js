#!/usr/bin/env node
require('dotenv').config();

const bcrypt = require('bcrypt');
const corePool = require('../src/core/database/corePool');
const { getTenantPool } = require('../src/tenant/database/tenantPoolFactory');
const auditLogger = require('../src/tenant/middleware/audit.middleware');

(async () => {
  try {
    console.log('🔍 Starte Health-Check für alle Tenants...');

    // 🔎 Slugs aus Core-Meta-DB laden
    const { rows } = await corePool.query(
      `SELECT slug FROM tenants ORDER BY slug ASC`
    );

    const slugs = rows.map(r => r.slug);
    console.log('📋 Gefundene Tenants:', slugs);

    for (const slug of slugs) {
      console.log(`\n--- 🏥 Health-Check für Tenant: ${slug} ---`);

      let client;

      try {
        const pool = getTenantPool(slug);
        client = await pool.connect();

        // 1️⃣ Tabelle users prüfen
        const checkUsers = await client.query(`
          SELECT COUNT(*)::int AS count
          FROM information_schema.tables
          WHERE table_name = 'users'
        `);

        if (!checkUsers.rows[0].count) {
          console.warn(`⚠️ Tenant ${slug}: Keine Tabelle 'users' gefunden`);
          client.release();
          continue;
        }

        // 2️⃣ Mindestens 1 User prüfen
        const resUsers = await client.query(`
          SELECT id, email, password, must_change_pw, last_login
          FROM users
          ORDER BY created_at ASC
          LIMIT 1
        `);

        if (!resUsers.rowCount) {
          console.warn(`⚠️ Tenant ${slug}: Keine Benutzer vorhanden`);
        } else {
          const u = resUsers.rows[0];

          console.log(
            `✅ Tenant ${slug}: Beispiel-User = ${u.email}, last_login = ${u.last_login || 'nie'}`
          );

          // 🔐 Passwort-Test
          if (u.password && u.password.startsWith('$2')) {
            const dummyPass = 'SuperSecret123!';
            const match = await bcrypt.compare(dummyPass, u.password);

            console.log(
              match
                ? `🔑 Tenant ${slug}: Passwort-Test OK (passt zu "${dummyPass}")`
                : `🔑 Tenant ${slug}: Passwort-Hash valide, aber "${dummyPass}" passt NICHT`
            );
          } else {
            console.warn(
              `⚠️ Tenant ${slug}: Passwort-Feld leer oder kein bcrypt-Hash`
            );
          }
        }

        // 3️⃣ Audit-Test
        try {
          const fakeReq = {
            method: 'GET',
            originalUrl: '/health-check',
            ip: '127.0.0.1',
            session: {
              tenantUser: {
                id: '00000000-0000-0000-0000-000000000001'
              }
            },
            tenantSlug: slug,
            body: {},
            pgClient: client
          };

          const fakeRes = { on: () => {} };

          await new Promise(resolve =>
            auditLogger(fakeReq, fakeRes, resolve)
          );

          console.log(
            `✅ Tenant ${slug}: Audit-Middleware erfolgreich durchlaufen`
          );
        } catch (auditErr) {
          console.error(
            `❌ Tenant ${slug}: Audit-Fehler:`,
            auditErr.message
          );
        }

        client.release();

      } catch (err) {
        if (client) client.release();
        console.error(
          `❌ Tenant ${slug}: Fehler im Health-Check:`,
          err.message
        );
      }
    }

    console.log('\n🎉 Health-Check abgeschlossen.');
    process.exit(0);

  } catch (err) {
    console.error('💥 Globaler Fehler im Health-Check:', err);
    process.exit(1);
  }
})();