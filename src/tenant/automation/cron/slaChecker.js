'use strict';

const cron = require('node-cron');

const corePool = require('@core/database/corePool');
const { getTenantPool } =
  require('@tenant/database/tenantPoolFactory');

const { notifyAll } =
  require('@tenant/services/notification.service');


async function getAllTenantSlugs() {

  const { rows } = await corePool.query(
    'SELECT slug FROM tenants WHERE active = true'
  );

  return rows.map(r => r.slug);

}


/* ─────────────────────────────────────────────
   SLA Checker
──────────────────────────────────────────── */

async function runSlaCheck() {

  console.log('⏱️ SLA Checker gestartet');

  try {

    const slugs = await getAllTenantSlugs();

    for (const slug of slugs) {

      let client;

      try {

        client =
          await getTenantPool(slug).connect();

        const { rows: overdue } =
          await client.query(`
            SELECT
              t.id,
              t.title,
              t.ticket_nr,
              t.status,
              t.due_date,
              t.assignee_id,
              t.assignee_team_id,
              u.name AS assignee_name,
              tm.name AS team_name
            FROM tickets t
            LEFT JOIN users u
              ON t.assignee_id = u.id
            LEFT JOIN teams tm
              ON t.assignee_team_id = tm.id
            WHERE t.due_date IS NOT NULL
              AND t.status NOT IN ('closed','cancelled')
              AND NOW() > t.due_date
          `);

        if (!overdue.length) continue;

        console.log(
          `⚠️ ${slug}: ${overdue.length} Tickets über SLA`
        );

        for (const t of overdue) {

          const diffHours =
            Math.round(
              (Date.now() - new Date(t.due_date)) / 36e5
            );

          const level =
            diffHours < 12
              ? 'info'
              : diffHours < 24
              ? 'warning'
              : diffHours < 48
              ? 'critical'
              : 'severe';

          await notifyAll(client, slug, t, {

            title:
              `⏰ SLA verletzt: #${t.ticket_nr} (${level.toUpperCase()})`,

            body:
              `Ticket "${t.title}" ist seit ${diffHours} Stunden überfällig.\n` +
              (t.team_name
                ? `Team: ${t.team_name}`
                : t.assignee_name
                ? `Assignee: ${t.assignee_name}`
                : ''),

            icon: '⏰',
            severity: level

          });

          if (level === 'critical' || level === 'severe') {

            const leads =
              await client.query(
                `
                SELECT id
                FROM users
                WHERE team = $1
                  AND role IN ('lead','admin')
                `,
                [t.assignee_team_id]
              );

            for (const lead of leads.rows) {

              await notifyAll(
                client,
                slug,
                { id: t.id, assignee_id: lead.id },
                {
                  title:
                    `🚨 Eskalation Ticket #${t.ticket_nr}`,
                  body:
                    `Ticket "${t.title}" ist ${diffHours} h überfällig.`,
                  icon: '🚨',
                  severity: level
                }
              );

            }

          }

        }

      } catch (err) {

        console.error(
          `❌ SLA Check Fehler bei ${slug}:`,
          err.message
        );

      } finally {

        if (client) client.release();

      }

    }

  } catch (err) {

    console.error(
      '❌ Globaler SLA Checker Fehler:',
      err.message
    );

  }

}


/* ─────────────────────────────────────────────
   Cron
──────────────────────────────────────────── */

function registerSlaChecker() {

  cron.schedule(
    '*/5 * * * *',
    runSlaCheck,
    { timezone: 'Europe/Berlin' }
  );

  console.log(
    '✅ SLA Checker Cronjob registriert (alle 5 Minuten)'
  );

}

module.exports = { registerSlaChecker };