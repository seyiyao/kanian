#!/usr/bin/env node
/**
 * 🌐 Multi-Tenant Knex Migration Runner
 * Führt alle SQL-/Knex-Migrationen für jeden aktiven Tenant aus.
 * Erstellt JSON-Report + sauberes Error-Handling.
 */

require('dotenv').config();
const fs = require('fs');
const path = require('path');
const knex = require('knex');
const { getAllTenants } = require('../tenants');

(async () => {
  const start = Date.now();
  const results = [];
  const dateStr = new Date().toISOString().split('T')[0];
  const reportDir = path.resolve(__dirname, '../../../logs');
  if (!fs.existsSync(reportDir)) fs.mkdirSync(reportDir, { recursive: true });

  console.log(`🚀 Starte Multi-Tenant-Migration (${dateStr})`);

  try {
    const tenants = await getAllTenants();
    if (!tenants.length) {
      console.warn('⚠️ Keine aktiven Tenants gefunden.');
      process.exit(0);
    }

    for (const tenant of tenants) {
      const { slug, host, db_name, user, password } = tenant;
      const result = { slug, status: 'OK', message: '' };

      console.log(`\n🏢 Tenant: ${slug}`);
      console.log(`→ DB: ${db_name} @ ${host}`);

const config = {
  client: 'pg',
  connection: {
    host,
    user,
    password,
    database: db_name,
    port: process.env.DB_PORT || 5432,
    ssl:
      process.env.PGSSLMODE === 'require'
        ? { rejectUnauthorized: false }
        : false
  },
  migrations: {
    // ✅ korrigierter Pfad
    directory: path.resolve(process.cwd(), 'migrations'),
    tableName: '_knex_migrations'
  }
};

      const db = knex(config);

      try {
        await db.migrate.latest(); // idempotent
        console.log(`✅ Migration erfolgreich für ${slug}`);
      } catch (err) {
        result.status = 'ERROR';
        result.message = err.message;
        console.error(`❌ Fehler bei Migration für ${slug}: ${err.message}`);
      } finally {
        await db.destroy();
        results.push(result);
      }
    }

    // 📊 Report speichern
    const reportPath = path.join(reportDir, `migration-report-${dateStr}.json`);
    fs.writeFileSync(reportPath, JSON.stringify(results, null, 2));
    console.log('\n------------------------------------------------');
    console.log(`🧾 Migrationsreport: ${reportPath}`);
    console.log('------------------------------------------------');

    const ok = results.filter(r => r.status === 'OK').length;
    const failed = results.filter(r => r.status === 'ERROR').length;
    console.log(`🏁 Gesamt: ${ok} erfolgreich, ${failed} fehlgeschlagen.`);
    console.log(`⏱ Dauer: ${(Date.now() - start) / 1000}s`);
    process.exit(failed ? 1 : 0);
  } catch (err) {
    console.error('💥 Schwerwiegender Fehler:', err.message);
    process.exit(1);
  }
})();
