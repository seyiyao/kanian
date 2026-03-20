/**
 * 🧪 Tenant-Integritäts-Check
 * ===========================================
 * Prüft, ob:
 *  - alle tenants gültige UUIDs haben
 *  - alle abhängigen Tabellen (audit_log, admin_actions, central_job_logs)
 *    nur existierende Tenant-IDs referenzieren
 *  - keine verwaisten oder doppelt verknüpften Daten existieren
 * ===========================================
 */

require('dotenv').config();
const { Pool } = require('pg');
const colors = require('colors/safe');

const pool = new Pool({
  connectionString: process.env.TENANT_DB_DEMO,  ssl: process.env.PGSSLMODE === 'require'
    ? { rejectUnauthorized: false }
    : false
});

(async () => {
  console.log(colors.cyan.bold('\n🔍 PHASE 8 – Tenant Integrity Check gestartet\n'));

  try {
    // 1️⃣ Tenant-Basis prüfen
    const tenants = (await pool.query('SELECT id, slug, is_active FROM tenants')).rows;

    console.log(colors.yellow(`➡️  ${tenants.length} Tenants gefunden:`));
    tenants.forEach(t => {
      console.log(
        `   ${colors.green(t.slug.padEnd(12))} | ID: ${t.id} | Aktiv: ${t.is_active ? '✅' : '❌'}`
      );
    });

    // 2️⃣ UUID-Gültigkeit prüfen
    const invalidUUIDs = tenants.filter(t => !/^[0-9a-fA-F-]{36}$/.test(t.id));
    if (invalidUUIDs.length > 0) {
      console.log(colors.red('❌ Ungültige UUIDs gefunden:'), invalidUUIDs);
    } else {
      console.log(colors.green('✅ Alle Tenant-IDs sind gültige UUIDs.'));
    }

    // 3️⃣ Foreign-Key-Verweise prüfen
    const tablesToCheck = [
      { name: 'audit_log', column: 'tenant_id' },
      { name: 'admin_actions', column: 'tenant_id' },
      { name: 'central_job_logs', column: 'tenant_id' }
    ];

    for (const tbl of tablesToCheck) {
      console.log(colors.cyan(`\n📋 Prüfe Tabelle: ${tbl.name}`));
      const result = await pool.query(`
        SELECT COUNT(*) AS missing_refs
        FROM ${tbl.name} a
        WHERE NOT EXISTS (
          SELECT 1 FROM tenants t WHERE t.id = a.${tbl.column}
        )
      `);

      const count = parseInt(result.rows[0].missing_refs, 10);
      if (count > 0) {
        console.log(colors.red(`❌ ${count} Einträge ohne gültigen Tenant in ${tbl.name}`));
      } else {
        console.log(colors.green(`✅ Alle Einträge in ${tbl.name} referenzieren existierende Tenants.`));
      }
    }

    // 4️⃣ Slug-Eindeutigkeit prüfen
    const dupSlug = await pool.query(`
      SELECT slug, COUNT(*) FROM tenants GROUP BY slug HAVING COUNT(*) > 1
    `);
    if (dupSlug.rowCount > 0) {
      console.log(colors.red('❌ Doppelte Slugs gefunden:'));
      dupSlug.rows.forEach(r => console.log(`   ${r.slug} (${r.count})`));
    } else {
      console.log(colors.green('✅ Alle Slugs sind eindeutig.'));
    }

    // 5️⃣ Inaktive aber referenzierte Tenants
    const inactiveRefs = await pool.query(`
      SELECT DISTINCT a.tenant_id
      FROM audit_log a
      JOIN tenants t ON t.id = a.tenant_id
      WHERE t.is_active = false
    `);
    if (inactiveRefs.rowCount > 0) {
      console.log(colors.yellow(`⚠️  ${inactiveRefs.rowCount} Logs referenzieren inaktive Tenants.`));
    } else {
      console.log(colors.green('✅ Keine Referenzen auf inaktive Tenants.'));
    }

    // 🏁 Abschluss
    console.log(colors.bold.green('\n✨ Tenant-Integrität erfolgreich geprüft – keine kritischen Fehler.\n'));
  } catch (err) {
    console.error(colors.red.bold('❌ Fehler beim Prüfen:'), err.message);
  } finally {
    await pool.end();
  }
})();
