/**
 * 🧱 Ticket Queue (BullMQ + ioredis)
 * Verwaltung aller Ticket-Jobs:
 *   - createLinkedTicket
 *   - syncStatus
 *   - deleteLinkedTicket
 *
 * Wird von den Services genutzt, um Jobs einzureihen.
 * Der eigentliche Worker läuft in `ticket.worker.js`.
 */
require('dotenv').config();

process.env.BULLMQ_FORCE_LOCAL = 'true'; // ⚙️ verhindert CLIENT SETINFO Fehler bei Redis 7.4+

const { Queue } = require('bullmq');
const IORedis = require('ioredis');

// ------------------------------------------------------------
// 🔗 ioredis Verbindung (BullMQ-kompatibel + stabil)
// ------------------------------------------------------------
const connection = new IORedis(process.env.REDIS_URL || 'redis://127.0.0.1:6379', {
  maxRetriesPerRequest: null, // Pflicht für BullMQ
  enableReadyCheck: false, // beschleunigt Startup
  enableAutoPipelining: false,
  retryStrategy: times => Math.min(times * 200, 2000),
  commandTimeout: 10000,
});

// Health Logs
connection.on('connect', () => console.log('✅ Redis verbunden für TicketQueue'));
connection.on('error', err => console.error('❌ Redis-Fehler:', err.message));
connection.on('close', () => console.warn('⚠️ Redis-Verbindung geschlossen'));

// ------------------------------------------------------------
// 🎯 TicketQueue Definition
// ------------------------------------------------------------
const TicketQueue = new Queue('ticketQueue', {
  connection,
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: 'exponential', delay: 3000 },
    removeOnComplete: 500,
    removeOnFail: 1000,
  },
});

// ------------------------------------------------------------
// 📦 Exportieren für Service-Module
// ------------------------------------------------------------
module.exports = { TicketQueue, connection };
