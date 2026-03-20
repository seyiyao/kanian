'use strict';

const cron = require('node-cron');

const corePool = require('@core/database/corePool');

const { getTenantPool } =
  require('@tenant/database/tenantPoolFactory');

const { autoArchiveClosedTickets } =
  require('../../../modules/tasks/services/archive/autoArchive.service');

const { audit } =
  require('../../../utils/audit/audit.helper');


/* ─────────────────────────────────────────────
   📦 Alle Tenant-Slugs laden
──────────────────────────────────────────── */

async function getAllTenantSlugs() {

  const { rows } = await corePool.query(
    'SELECT slug FROM tenants WHERE active = true'
  );

  return rows.map(r => r.slug);

}


/* ─────────────────────────────────────────────
   📦 Archivierungsjob
──────────────────────────────────────────── */

async function runArchiveOldTickets() {

  console.log('📦 [CRON] Starte Auto-Archivierung alter Tickets…');

  const slugs = await getAllTenantSlugs();

  for (const slug of slugs) {

    let client;

    try {

      client =
        await getTenantPool(slug).connect();

      const { rows } = await client.query(
        'SELECT tenant_id FROM settings LIMIT 1'
      );

      const tenantId = rows?.[0]?.tenant_id;

      const archived =
        await autoArchiveClosedTickets(
          client,
          tenantId,
          30
        );

      if (archived.length > 0) {

        console.log(
          `📦 ${slug}: ${archived.length} Tickets archiviert.`
        );

        for (const t of archived) {

          await audit(
            'SYSTEM',
            tenantId,
            slug,
            'TICKET_AUTO_ARCHIVE',
            'Ticket automatisch archiviert (>30 Tage geschlossen)',
            { ticket_id: t.id },
            '/cron/archiveOldTickets'
          );

        }

      }

    } catch (err) {

      console.error(
        `❌ Archiv-Job Fehler bei ${slug}:`,
        err.message
      );

    } finally {

      if (client) client.release();

    }

  }

}


/* ─────────────────────────────────────────────
   ⏰ Job registrieren
──────────────────────────────────────────── */

function registerArchiveJob() {

  cron.schedule(
    '30 3 * * *',
    runArchiveOldTickets,
    {
      timezone: 'Europe/Berlin'
    }
  );

  console.log(
    '✅ Auto-Archivierungsjob registriert (täglich 03:30)'
  );

}


module.exports = { registerArchiveJob };