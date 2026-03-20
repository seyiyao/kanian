require('dotenv').config();
process.env.BULLMQ_FORCE_LOCAL = 'true';

const { Worker } = require('bullmq');
const IORedis = require('ioredis');
const { Pool } = require('pg');
const ticketSyncCore = require('../modules/tasks/services/ticketSync.service');

/* ------------------------------------------------------------
   🔗 Redis
------------------------------------------------------------ */

const connection = new IORedis(process.env.REDIS_URL || 'redis://127.0.0.1:6379', {
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
  enableAutoPipelining: false,
  retryStrategy: times => Math.min(times * 200, 2000),
  commandTimeout: 10000,
});

connection.on('connect', () => console.log('✅ Redis verbunden für Ticket-Worker'));
connection.on('error', err => console.error('❌ Redis-Fehler (Worker):', err.message));

/* ------------------------------------------------------------
   🔗 Tenant Pool Factory
------------------------------------------------------------ */

function createTenantPool(slug) {
  const envKey = `TENANT_DB_${slug.toUpperCase()}`;
  const connectionString = process.env[envKey];

  if (!connectionString) {
    throw new Error(`Keine DB-Config für ${envKey}`);
  }

  return new Pool({ connectionString });
}

/* ------------------------------------------------------------
   ⚙️ Worker
------------------------------------------------------------ */

const worker = new Worker(
  'ticketQueue',
  async job => {
    const { action, payload } = job.data;
    const tenant = payload.tenant || { slug: 'demo' };

    console.log(`🎫 [Worker] Starte Job "${action}" für Tenant "${tenant.slug}"`);

    const pool = createTenantPool(tenant.slug);
    const client = await pool.connect();

    try {
      switch (action) {
        case 'create':
          await ticketSyncCore._processCreate(client, payload);
          break;
        case 'syncStatus':
          await ticketSyncCore._processSyncStatus(client, payload);
          break;
        case 'delete':
          await ticketSyncCore._processDelete(client, payload);
          break;
        default:
          console.warn(`⚠️ Unbekannte Ticket-Action: ${action}`);
      }

      console.log(`✅ [Worker] Job "${action}" erfolgreich abgeschlossen`);

    } catch (err) {
      console.error(`❌ [Worker] Fehler in Job "${action}":`, err);
      throw err;

    } finally {
      client.release();
      await pool.end();
    }
  },
  { connection, concurrency: 3 }
);

console.log('✅ Ticket-Worker aktiv – wartet auf Jobs ...');