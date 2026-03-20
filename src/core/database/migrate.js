const fs = require('fs');
const path = require('path');
const { DateTime } = require('luxon');

const DEFAULT_TENANT = 'global';

/* -------------------------------------------------- */
/* LOGGING                                            */
/* -------------------------------------------------- */

function getLogPaths(tenantSlug = DEFAULT_TENANT) {

  const baseDir = path.join(__dirname, `../../../logs/${tenantSlug}`);

  const logText = path.join(baseDir, 'migration.log');
  const logJson = path.join(baseDir, 'migration.json');

  if (!fs.existsSync(baseDir)) {
    fs.mkdirSync(baseDir, { recursive: true });
  }

  return { logText, logJson };
}

function logMigration(msg, tenantSlug = DEFAULT_TENANT) {

  const timestamp = DateTime.now()
    .setZone('Europe/Berlin')
    .toISO();

  const entry = `[${timestamp}] ${msg}`;

  const { logText, logJson } = getLogPaths(tenantSlug);

  console.log(entry);
  fs.appendFileSync(logText, entry + '\n');

  const jsonEntry = {
    timestamp,
    message: msg,
    tenant: tenantSlug
  };

  let existing = [];

  if (fs.existsSync(logJson)) {
    try {
      existing = JSON.parse(fs.readFileSync(logJson, 'utf8'));
    } catch (_) {
      existing = [];
    }
  }

  existing.push(jsonEntry);

  fs.writeFileSync(
    logJson,
    JSON.stringify(existing, null, 2)
  );
}

/* -------------------------------------------------- */
/* MIGRATION TABLE                                    */
/* -------------------------------------------------- */

async function initMigrationTable(pgClient) {

  await pgClient.query(`
    CREATE TABLE IF NOT EXISTS migrations (
      id SERIAL PRIMARY KEY,
      filename TEXT UNIQUE NOT NULL,
      executed_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);

}

async function getAppliedMigrations(pgClient) {

  const res = await pgClient.query(`
    SELECT filename FROM migrations
  `);

  return res.rows.map(r => r.filename);

}

/* -------------------------------------------------- */
/* PATH RESOLUTION                                    */
/* -------------------------------------------------- */
function resolveMigrationPath(tenantSlug) {

  const base = path.join(
    __dirname,
    'migrations'
  );

  if (tenantSlug === 'core') {
    return path.join(base, 'core');
  }

  return path.join(base, 'tenant');

}

/* -------------------------------------------------- */
/* RUN MIGRATIONS                                     */
/* -------------------------------------------------- */

async function runMigrations(tenantSlug, pgClient) {

  const migrationsPath = resolveMigrationPath(tenantSlug);

  if (!fs.existsSync(migrationsPath)) {

    logMigration(
      `⚠️ Kein Migrations-Ordner gefunden: ${migrationsPath}`,
      tenantSlug
    );

    return;
  }

  await initMigrationTable(pgClient);

  const applied = await getAppliedMigrations(pgClient);

  const files = fs
    .readdirSync(migrationsPath)
    .filter(f => f.endsWith('.sql'))
    .sort();

  for (const file of files) {

    if (applied.includes(file)) {

      logMigration(
        `⏭️ Migration übersprungen: ${file}`,
        tenantSlug
      );

      continue;
    }

    const sql = fs.readFileSync(
      path.join(migrationsPath, file),
      'utf8'
    );

    try {

      await pgClient.query(sql);

      await pgClient.query(
        `INSERT INTO migrations (filename) VALUES ($1)`,
        [file]
      );

      logMigration(
        `✅ Migration ausgeführt: ${file}`,
        tenantSlug
      );

    } catch (err) {

      logMigration(
        `❌ Fehler bei Migration ${file}: ${err.message}`,
        tenantSlug
      );

      throw err;

    }

  }

}

/* -------------------------------------------------- */

module.exports = {
  migrate: runMigrations
};