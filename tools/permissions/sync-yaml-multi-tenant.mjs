import fs from 'fs';
import path from 'path';
import yaml from 'yaml';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import chalk from 'chalk';
import pg from 'pg';
import 'dotenv/config';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// YAML Dateien
const permissionsYamlPath = path.join(__dirname, '../../docs/permissions.yaml');
const rolesYamlPath = path.join(__dirname, '../../docs/roles.yaml');

// Core DB
const centralPool = new pg.Pool({
  connectionString: process.env.TENANT_DB_DEMO,  ssl: process.env.PGSSLMODE !== 'disable'
});

// Tenant Pool Factory
function createTenantPool(dbName) {

  const envKey = `TENANT_DB_${dbName.replace(/^kanian_/, '').toUpperCase()}`;
  const connectionString = process.env[envKey];

  if (!connectionString) {
    throw new Error(`❌ ENV Variable ${envKey} fehlt`);
  }

  return new pg.Pool({
    connectionString,
    ssl: process.env.PGSSLMODE !== 'disable'
  });

}

// --------------------------------------------------
// Tenant UUID holen
// --------------------------------------------------

async function getTenantUUIDBySlug(slug) {

  const client = await centralPool.connect();

  try {

    const { rows } = await client.query(
      `SELECT id FROM tenants WHERE slug = $1`,
      [slug]
    );

    if (!rows.length) {
      console.warn(chalk.yellow(`⚠️ Kein Tenant gefunden mit Slug: ${slug}`));
      return null;
    }

    return rows[0].id;

  } finally {
    client.release();
  }

}

// --------------------------------------------------
// Permission Insert
// --------------------------------------------------

async function insertPermission(client, key, label) {

  await client.query(
    `
    INSERT INTO permissions (key, label, tenant_id)
    SELECT $1::varchar, $2::text, NULL
    WHERE NOT EXISTS (
      SELECT 1
      FROM permissions
      WHERE key = $1
      AND tenant_id IS NULL
    )
    `,
    [key, label]
  );

}

// --------------------------------------------------
// Role Insert
// --------------------------------------------------

async function insertRole(client, name, description, tenantId) {

  await client.query(
    `
    INSERT INTO roles (name, description, tenant_id, is_global)
    VALUES ($1, $2, $3, false)
    ON CONFLICT (lower(name), tenant_id)
    WHERE is_global = false
    DO NOTHING
    `,
    [name, description || '', tenantId]
  );

}

// --------------------------------------------------
// Tenant Sync
// --------------------------------------------------

async function syncForDatabase(dbName) {

  const tenantSlug = dbName.replace(/^kanian_/, '');
  const tenantUUID = await getTenantUUIDBySlug(tenantSlug);

  if (!tenantUUID) {
    console.error(chalk.red(`❌ Tenant-ID für ${tenantSlug} nicht gefunden – überspringe.`));
    return;
  }

  const pool = createTenantPool(dbName);
  const client = await pool.connect();

  try {

    console.log(chalk.cyan(`\n🔁 Sync für Mandant: ${dbName}`));

    await client.query('BEGIN');

    const permissionsYaml =
      yaml.parse(fs.readFileSync(permissionsYamlPath, 'utf8')).permissions || [];

    const rolesYaml =
      yaml.parse(fs.readFileSync(rolesYamlPath, 'utf8')).roles || [];

    // Permissions synchronisieren
    for (const perm of permissionsYaml) {
      await insertPermission(client, perm.key, perm.description || '');
    }

    // Rollen synchronisieren
    for (const role of rolesYaml) {
      await insertRole(client, role.name, role.description || '', tenantUUID);
    }

    await client.query('COMMIT');

    console.log(chalk.green(`✅ Sync abgeschlossen: ${dbName}`));

  } catch (err) {

    await client.query('ROLLBACK');

    console.error(
      chalk.red(`❌ Fehler bei ${dbName}:`),
      err.message
    );

  } finally {

    client.release();
    await pool.end();

  }

}

// --------------------------------------------------
// Alle Tenants holen
// --------------------------------------------------

async function getAllTenantDatabases() {

  const client = await centralPool.connect();

  try {

    const { rows } = await client.query(`
      SELECT slug
      FROM tenants
      WHERE slug != 'core-system'
    `);

    if (!rows.length) {
      console.warn(chalk.yellow('⚠️ Keine Tenants gefunden.'));
      return [];
    }

    console.log(
      chalk.blue(`🔎 ${rows.length} Tenant-Datenbanken gefunden`)
    );

    return rows.map(r => `kanian_${r.slug}`);

  } finally {
    client.release();
  }

}

// --------------------------------------------------
// MAIN
// --------------------------------------------------

(async () => {

  const databases = await getAllTenantDatabases();

  for (const db of databases) {
    await syncForDatabase(db);
  }

  await centralPool.end();

  console.log(
    chalk.bgGreen.black('\n🎉 Alle Mandanten synchronisiert.\n')
  );

  process.exit(0);

})();