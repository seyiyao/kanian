'use strict';

const cron = require('node-cron');

const corePool = require('@core/database/corePool');
const { getTenantPool } = require('@tenant/database/tenantPoolFactory');

const ticketsModel = require('../../../modules/tasks/models/tickets.model');

const { notifyAll } =
  require('@tenant/services/notification.service');


/* ─────────────────────────────────────────────
   Tenant Slugs laden
──────────────────────────────────────────── */

async function getAllTenantSlugs() {

  const { rows } = await corePool.query(
    'SELECT slug FROM tenants WHERE active = true'
  );

  return rows.map(r => r.slug);

}


/* ─────────────────────────────────────────────
   Recurring Tasks
──────────────────────────────────────────── */

async function runRecurringTasks() {

  console.log('[CRON] Erzeuge wiederkehrende Tickets für alle Tenants');

  try {

    const slugs = await getAllTenantSlugs();

    for (const slug of slugs) {

      let client;

      try {

        client =
          await getTenantPool(slug).connect();

        const mandantRes =
          await client.query('SELECT id FROM mandant LIMIT 1');

        if (!mandantRes.rowCount) {

          console.warn(
            `⚠️ Kein Mandant in Tenant ${slug} gefunden`
          );

          continue;

        }

        const mandantId = mandantRes.rows[0].id;

        const sysUserRes = await client.query(
          "SELECT id FROM users WHERE role = 'system' LIMIT 1"
        );

        const systemUserId =
          sysUserRes.rowCount
            ? sysUserRes.rows[0].id
            : null;

        const tasksRes = await client.query(
          `
          SELECT *
          FROM recurring_tasks
          WHERE mandant_id = $1
            AND active = true
            AND (
              last_created_at IS NULL
              OR last_created_at + due_interval <= NOW()
            )
          `,
          [mandantId]
        );

        if (!tasksRes.rowCount) {

          console.log(
            `ℹ️ Keine fälligen Recurring Tasks für ${slug}`
          );

          continue;

        }

        for (const task of tasksRes.rows) {

          const ticket =
            await ticketsModel.create(client, {

              mandant_id: mandantId,
              title: task.title,
              location: task.location,
              urgency: task.urgency,
              description: task.description,

              status: 'open',

              created_by: systemUserId,

              assignee_id: task.assignee_id || null,
              assignee_team: task.assignee_team || null,

              due_date:
                new Date(Date.now() + task.due_interval),

              tags: task.tags || [],
              attachments: []

            });

          console.log(
            `✅ Recurring Ticket "${ticket.title}" für ${slug}`
          );

          await client.query(
            'UPDATE recurring_tasks SET last_created_at = NOW() WHERE id = $1',
            [task.id]
          );

          await notifyAll(client, slug, ticket, {
            title: '🛠 Neues wiederkehrendes Ticket',
            body: `Ticket "${ticket.title}" wurde automatisch erstellt.`,
            icon: '🛠'
          });

        }

      } catch (err) {

        console.error(
          `❌ Fehler bei Tenant ${slug}:`,
          err.message
        );

      } finally {

        if (client) client.release();

      }

    }

  } catch (err) {

    console.error(
      '❌ Globaler Fehler bei Recurring Tasks:',
      err.message
    );

  }

}


/* ─────────────────────────────────────────────
   Cron Registrierung
──────────────────────────────────────────── */

function registerRecurringTasks() {

  cron.schedule(
    '0 8 * * *',
    runRecurringTasks,
    { timezone: 'Europe/Berlin' }
  );

  console.log(
    '✅ Recurring Tasks Cronjob registriert (08:00)'
  );

}

module.exports = { registerRecurringTasks };