#!/usr/bin/env node
/**
 * 🔧 fix-roles-unique.js
 * ------------------------------------------------------------
 * Entfernt alte globale Rollen-Constraint
 * und erstellt (name, tenant_id) als eindeutige Kombination
 * für alle aktiven Tenants.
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

// 📊 Alle aktiven Tenants abrufen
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
  } catch (err) {
    console.error(chalk.red("❌ Fehler beim Abrufen der Tenants:"), err.message);
    return [];
  } finally {
    client.release();
  }
}

// 🧩 Constraint-Korrektur in einer Tenant-DB
async function fixRolesConstraint(dbName, slug) {
  const pool = createTenantPool(dbName);
  let client;
  try {
    client = await pool.connect();
  } catch (err) {
    if (err.code === "3D000") {
      console.warn(chalk.yellow(`⚠️ Überspringe ${slug}: Datenbank ${dbName} existiert nicht.`));
      return;
    }
    console.error(chalk.red(`❌ Fehler beim Verbinden mit ${dbName}: ${err.message}`));
    return;
  }

  try {
    console.log(chalk.cyan(`\n🔧 Fixiere Rollen-Constraint in Tenant: ${slug} (${dbName})`));

    await client.query(`ALTER TABLE roles DROP CONSTRAINT IF EXISTS roles_name_unique;`);
    await client.query(
      `ALTER TABLE roles ADD CONSTRAINT roles_name_unique UNIQUE (name, tenant_id);`
    );

    console.log(chalk.green(`✅ Constraint (name, tenant_id) erfolgreich gesetzt.`));
  } catch (err) {
    console.error(chalk.red(`❌ Fehler bei ${slug}: ${err.message}`));
  } finally {
    if (client) client.release();
    await pool.end();
  }
}

// 🚀 Hauptlauf
(async () => {
  console.log(chalk.bold.blue("🚀 Starte automatische Rollen-Constraint-Fixierung...\n"));
  const tenants = await getAllTenants();

  if (!tenants.length) {
    console.warn(chalk.yellow("⚠️ Keine aktiven Tenants gefunden."));
    process.exit(0);
  }

  console.log(chalk.gray(`📊 Gefundene Tenants: ${tenants.map((t) => t.slug).join(", ")}`));

  for (const tenant of tenants) {
    await fixRolesConstraint(tenant.db, tenant.slug);
  }

  await centralPool.end();
  console.log(chalk.bgGreen.black("\n🎉 Alle Tenants erfolgreich angepasst.\n"));
  process.exit(0);
})();
