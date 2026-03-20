#!/usr/bin/env node
/**
 * 🔧 fix-roles-tenantid.mjs
 * ------------------------------------------------------------
 * Prüft alle Tenant-Datenbanken:
 *   - ob Spalte tenant_id in roles existiert
 *   - fügt sie hinzu, falls sie fehlt
 *   - legt UNIQUE (name, tenant_id) Constraint an
 * ------------------------------------------------------------
 */

import pg from "pg";
import chalk from "chalk";
import "dotenv/config";

const centralPool = new pg.Pool({
  connectionString: process.env.TENANT_DB_DEMO,  ssl: process.env.PGSSLMODE !== "disable",
});

function createTenantPool(dbName) {
  return new pg.Pool({
    connectionString: `postgres://${process.env.PG_USER}:${encodeURIComponent(
      process.env.PG_PASSWORD
    )}@${process.env.PG_HOST}:5432/${dbName}`,
    ssl: process.env.PGSSLMODE !== "disable",
  });
}

// 🔍 Tenants laden
async function getAllTenants() {
  const client = await centralPool.connect();
  try {
    const { rows } = await client.query(`
      SELECT id, slug, db_name
      FROM tenants
      WHERE is_active = true
      ORDER BY slug;
    `);
    return rows.map((t) => ({
      id: t.id,
      slug: t.slug,
      db: t.db_name || `kanian_${t.slug}`,
    }));
  } finally {
    client.release();
  }
}

// 🧩 Tenant-DB prüfen und ggf. reparieren
async function fixRolesTable(tenant) {
  const pool = createTenantPool(tenant.db);
  let client;
  try {
    client = await pool.connect();
  } catch (err) {
    if (err.code === "3D000") {
      console.warn(chalk.yellow(`⚠️ Überspringe ${tenant.slug}: DB ${tenant.db} existiert nicht.`));
      return;
    }
    console.error(chalk.red(`❌ Verbindung zu ${tenant.slug} fehlgeschlagen: ${err.message}`));
    return;
  }

  try {
    console.log(chalk.cyan(`\n🔍 Prüfe Rollen-Tabelle in Tenant: ${tenant.slug} (${tenant.db})`));

    // prüfen, ob tenant_id existiert
    const { rows } = await client.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'roles' AND column_name = 'tenant_id';
    `);

    if (rows.length === 0) {
      console.log(chalk.yellow(`⚠️ Spalte tenant_id fehlt – füge hinzu ...`));
      await client.query(`ALTER TABLE roles ADD COLUMN tenant_id uuid;`);
      console.log(chalk.green(`✅ Spalte tenant_id hinzugefügt.`));
    } else {
      console.log(chalk.gray(`✔️ tenant_id existiert bereits.`));
    }

    // Constraint prüfen und anlegen
    await client.query(`ALTER TABLE roles DROP CONSTRAINT IF EXISTS roles_name_unique;`);
    await client.query(`ALTER TABLE roles DROP CONSTRAINT IF EXISTS roles_name_tenant_unique;`);
    await client.query(
      `ALTER TABLE roles ADD CONSTRAINT roles_name_tenant_unique UNIQUE (name, tenant_id);`
    );

    console.log(chalk.green(`✅ Constraint (name, tenant_id) korrekt gesetzt.`));
  } catch (err) {
    console.error(chalk.red(`❌ Fehler bei ${tenant.slug}: ${err.message}`));
  } finally {
    if (client) client.release();
    await pool.end();
  }
}

// 🚀 Hauptlauf
(async () => {
  console.log(chalk.bold.blue("🚀 Starte automatische Prüfung/Fixierung von tenant_id in roles...\n"));
  const tenants = await getAllTenants();

  for (const tenant of tenants) {
    await fixRolesTable(tenant);
  }

  await centralPool.end();
  console.log(chalk.bgGreen.black("\n🎉 Alle Tenants erfolgreich überprüft und ggf. korrigiert.\n"));
})();
