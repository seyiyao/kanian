#!/usr/bin/env node

require('dotenv').config();
const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');
const { Client } = require('pg');
const { encrypt } = require('../../utils/crypto'); // 🔐 AES-256-CBC

const CORE_DB = process.env.CORE_DB;
const ADMIN_DB = process.env.POSTGRES_ADMIN || 'postgres://postgres:postgres@localhost:5432/postgres';
const INIT_SQL = path.resolve(__dirname, '../init/initTenantDb.sql');
const BACKUP_DIR = path.resolve(__dirname, '../backups');
const DB_USER = process.env.DB_USER || 'postgres';
const DB_PASS = process.env.DB_PASSWORD || 'postgres';
const DB_HOST = process.env.DB_HOST || 'localhost';

const action = process.argv[2];
const slug = process.argv[3];
const dbPrefix = process.env.TENANT_DB_PREFIX || 'kanian_';
const dbName = slug ? `${dbPrefix}${slug}` : null;

const allowedActions = ['create', 'enable', 'disable', 'delete', 'backup'];

if (!action || !allowedActions.includes(action)) {
  console.error(`❌ Ungültige Aktion. Nutze: ${allowedActions.join(' | ')}`);
  process.exit(1);
}

if (!slug || !/^[a-z0-9_-]+$/.test(slug)) {
  console.error('❌ Ungültiger oder fehlender Slug. Erlaubt: Kleinbuchstaben, Ziffern, -, _');
  process.exit(1);
}

async function auditLog(client, action, description, user = { name: 'CLI', email: 'cli@system.local', uuid: null }) {
  const { DateTime } = require('luxon');
  const crypto = require('crypto');

  const timestamp = DateTime.now().setZone('Europe/Berlin').toISO();
  const logEntry = {
    timestamp,
    user_id: user.uuid ?? null,
    user_name: user.name ?? 'CLI',
    user_email: user.email ?? 'cli@system.local',
    action,
    module: 'CLI',
    ip_address: '127.0.0.1',
    url: '-',
    description,
    event_type: 'CLI_ACTION',
    hash: null,
    previous_hash: null,
    tenant_slug: slug
  };

  logEntry.hash = crypto.createHash('sha256').update(JSON.stringify(logEntry)).digest('hex');
  logEntry.previous_hash = 'GENESIS';

  try {
    await client.query(
      `INSERT INTO audit_log (
        timestamp, user_id, user_name, user_email,
        action, module, ip_address, url, description,
        hash, event_type, previous_hash, tenant_slug
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
      [
        logEntry.timestamp,
        logEntry.user_id,
        logEntry.user_name,
        logEntry.user_email,
        logEntry.action,
        logEntry.module,
        logEntry.ip_address,
        logEntry.url,
        logEntry.description,
        logEntry.hash,
        logEntry.event_type,
        logEntry.previous_hash,
        logEntry.tenant_slug
      ]
    );
  } catch (err) {
    console.warn('⚠️ Audit-Log konnte nicht gespeichert werden:', err.message);
  }
}

async function run() {
  if (!CORE_DB) {
    console.error('❌ CORE_DB nicht definiert in .env');
    process.exit(1);
  }

  const coreClient = new Client({ connectionString: CORE_DB });
  await coreClient.connect();

  try {
    switch (action) {
      case 'create':
        await createTenant(coreClient);
        break;
      case 'enable':
        await updateTenantStatus(coreClient, true);
        break;
      case 'disable':
        await updateTenantStatus(coreClient, false);
        break;
      case 'delete':
        await deleteTenant(coreClient);
        break;
      case 'backup':
        await backupTenant(coreClient);
        break;
    }
  } catch (err) {
    console.error('❌ Fehler:', err.message);
  } finally {
    await coreClient.end();
  }
}

async function createTenant(coreClient) {
  const adminClient = new Client({ connectionString: ADMIN_DB });
  await adminClient.connect();

  try {
    await adminClient.query(`CREATE DATABASE "${dbName}"`);
    console.log(`✅ Datenbank "${dbName}" erstellt.`);
  } catch (err) {
    if (!/already exists/.test(err.message)) throw err;
    console.warn(`⚠️ Datenbank "${dbName}" existiert bereits.`);
  } finally {
    await adminClient.end();
  }

  const initSql = fs.readFileSync(INIT_SQL, 'utf8');
  const tenantDbUrl = `${ADMIN_DB.split('/')[0]}//${ADMIN_DB.split('/')[2].split('@')[1].split(':')[0]}:${DB_PASS}@${DB_HOST}:5432/${dbName}`;
  const tenantClient = new Client({ connectionString: tenantDbUrl });

  await tenantClient.connect();
  await tenantClient.query(initSql);
  await tenantClient.end();

  // 🔐 Passwort verschlüsseln
  const encryptedPass = encrypt(DB_PASS);

  await coreClient.query(
    `INSERT INTO tenants (name, slug, db_name, db_user, db_password_enc, is_active)
     VALUES ($1, $2, $3, $4, $5, true)
     ON CONFLICT (slug) DO NOTHING`,
    [`Mandant ${slug}`, slug, dbName, DB_USER, encryptedPass]
  );

  await auditLog(coreClient, 'CREATE_TENANT', `Tenant '${slug}' erstellt (CLI)`);
  console.log(`✅ Tenant '${slug}' angelegt & initialisiert.`);
}

async function updateTenantStatus(coreClient, isActive) {
  const statusText = isActive ? 'aktiviert' : 'deaktiviert';
  const res = await coreClient.query('UPDATE tenants SET is_active = $1 WHERE slug = $2', [isActive, slug]);

  if (res.rowCount) {
    await auditLog(coreClient, `${isActive ? 'ENABLE' : 'DISABLE'}_TENANT`, `Tenant '${slug}' ${statusText} (CLI)`);
    console.log(`✅ Tenant '${slug}' ${statusText}.`);
  } else {
    console.warn(`⚠️ Kein Tenant gefunden mit Slug '${slug}'.`);
  }
}

async function deleteTenant(coreClient) {
  await coreClient.query('DELETE FROM tenants WHERE slug = $1', [slug]);

  const adminClient = new Client({ connectionString: ADMIN_DB });
  await adminClient.connect();
  await adminClient.query(`DROP DATABASE IF EXISTS "${dbName}"`);
  await adminClient.end();

  await auditLog(coreClient, 'DELETE_TENANT', `Tenant '${slug}' und Datenbank gelöscht (CLI)`);
  console.log(`🗑️ Tenant '${slug}' und DB '${dbName}' gelöscht.`);
}

async function backupTenant(coreClient) {
  fs.mkdirSync(BACKUP_DIR, { recursive: true });
  const dateStr = new Date().toISOString().split('T')[0];
  const filename = path.join(BACKUP_DIR, `${slug}_${dateStr}.sql`);
  const quotedFilename = `"${filename.replace(/\\/g, '\\\\')}"`;

  try {
    execSync(
      `pg_dump -U ${DB_USER} -h ${DB_HOST} -Fc "${dbName}" > ${quotedFilename}`,
      { env: { ...process.env, PGPASSWORD: DB_PASS } }
    );

    await auditLog(coreClient, 'BACKUP_TENANT', `Backup für '${slug}' erfolgreich erstellt`);
    console.log(`✅ Backup gespeichert: ${filename}`);
  } catch (err) {
    console.error(`❌ Backup fehlgeschlagen: ${err.message}`);
  }
}

run();
