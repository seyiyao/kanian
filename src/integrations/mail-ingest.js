'use strict';

require('dotenv').config();

const { ImapFlow } = require('imapflow');
const { simpleParser } = require('mailparser');
const { Pool } = require('pg');

const casesModel = require('../modules/cases/models/cases.model');

const CORE_DB_URL = process.env.CORE_DB;

/* ------------------------------------------------------------
   🔗 Pool Factory
------------------------------------------------------------ */

function createCorePool() {

  if (!CORE_DB_URL) {
    throw new Error('CORE_DB nicht gesetzt.');
  }

  return new Pool({
    connectionString: CORE_DB_URL
  });

}

function createTenantPool(slug) {

  const envKey = `TENANT_DB_${slug.toUpperCase()}`;
  const connectionString = process.env[envKey];

  if (!connectionString) {
    throw new Error(`❌ Keine DB Config für ${envKey}`);
  }

  return new Pool({
    connectionString
  });

}

/* ------------------------------------------------------------
   🧩 Tenant-ID aus Core laden
------------------------------------------------------------ */

async function getTenantIdFromCore(slug) {

  const corePool = createCorePool();

  try {

    const { rows } = await corePool.query(
      'SELECT id FROM tenants WHERE slug = $1 LIMIT 1',
      [slug]
    );

    if (!rows[0]) {
      throw new Error(`❌ Tenant ${slug} nicht gefunden`);
    }

    return rows[0].id;

  } finally {

    await corePool.end();

  }

}

/* ------------------------------------------------------------
   ✉️ Mail Verarbeitung
------------------------------------------------------------ */

async function processNewMail(pgClient, tenantSlug, tenantId, mail) {

  try {

    const subject = mail.subject || '(Kein Betreff)';
    const description = mail.text || mail.html || '(Kein Inhalt)';
    const from = mail.from?.value?.[0]?.address || 'unknown';


    await casesModel.create(pgClient, tenantId, {

      title: subject,
      description,

      severity: 'medium',
      priority: 'medium',

      type: 'complaint',
      status: 'open',

      location: `E-Mail (${from})`,
      reported_by: null

    });

    console.log(`📬 [${tenantSlug}] Neuer Case aus Mail erstellt: ${subject}`);

  } catch (err) {

    console.error(`❌ [${tenantSlug}] Fehler beim Verarbeiten der Mail:`, err.message);

  }

}

/* ------------------------------------------------------------
   📡 IMAP Listener
------------------------------------------------------------ */

async function startMailIngestForTenant(tenantSlug, mailConfig) {

  const tenantId = await getTenantIdFromCore(tenantSlug);

  const pool = createTenantPool(tenantSlug);
  const pgClient = await pool.connect();

  const client = new ImapFlow({

    host: mailConfig.host,
    port: mailConfig.port,

    secure: mailConfig.tls,

    auth: {
      user: mailConfig.user,
      pass: mailConfig.password
    },

    logger: false

  });

  try {

    await client.connect();

    console.log(`📡 IMAP verbunden für Tenant: ${tenantSlug}`);

    await client.mailboxOpen('INBOX');

    /* ----------------------------------------
       Nur ungelesene Mails laden
    ---------------------------------------- */

    const unseen = await client.search({ seen: false });

    for (const uid of unseen) {

      const msg = await client.fetchOne(uid, { source: true });

      const mail = await simpleParser(msg.source);

      await processNewMail(pgClient, tenantSlug, tenantId, mail);

      await client.messageFlagsAdd(uid, ['\\Seen']);

    }

  } catch (err) {

    console.error(`💥 [${tenantSlug}] IMAP Fehler:`, err.message);

  } finally {

    pgClient.release();

    await client.logout().catch(() => {});

  }

}

/* ------------------------------------------------------------
   🌍 Start für alle Tenants
------------------------------------------------------------ */

async function startMailIngestForAllTenants() {

  try {

    const corePool = createCorePool();

    const { rows } = await corePool.query(
      'SELECT slug FROM tenants WHERE is_active = true'
    );

    await corePool.end();

    const mailConfig = {

      user: process.env.MAIL_USER,
      password: process.env.MAIL_PASSWORD,

      host: process.env.MAIL_HOST,
      port: 993,

      tls: true

    };

    if (!mailConfig.user || !mailConfig.password) {

      console.warn('⚠️ MAIL_USER oder MAIL_PASSWORD fehlt – Mail Ingest deaktiviert.');

      return;

    }

for (const { slug } of rows) {
  await startMailIngestForTenant(slug, mailConfig);
}

  } catch (err) {

    console.error('❌ Fehler beim Start des Mail-Ingest:', err.message);

  }

}

module.exports = {
  startMailIngestForAllTenants
};