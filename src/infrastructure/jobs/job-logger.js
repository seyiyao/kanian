// src/core/logger/job-logger.js
const { DateTime } = require('luxon');
const corePool = require('../../core/database/corePool'); // ✅ zentrale CORE-DB

/**
 * 🧾 Job-Log speichern
 * @param {object} params
 * @param {string} params.jobName - Name des Jobs
 * @param {string} params.status - Status (erfolgreich/fehler/ungültig)
 * @param {string} [params.detail] - Zusatzdetails
 * @param {string} params.tenantSlug - Mandant Slug
 * @param {string} params.tenantId - Mandant UUID
 */
async function logJob({ jobName, status, detail = '', tenantSlug, tenantId }) {
  const timestamp = DateTime.now().setZone('Europe/Berlin').toISO();

  let client;
  try {
    client = await corePool.connect();

    await client.query(
      `
      INSERT INTO central_job_logs 
        (tenant_id, tenant_slug, job_name, status, detail, executed_at)
      VALUES ($1, $2, $3, $4, $5, $6)
      `,
      [tenantId, tenantSlug, jobName, status, detail, timestamp]
    );

    if (process.env.NODE_ENV === 'development') {
      console.log(`📝 [logJob] (${tenantSlug}) ${jobName} | ${status}`);
    }
  } catch (err) {
    console.error(`❌ [logJob] Fehler beim Insert (${tenantSlug}):`, err.message);
  } finally {
    client?.release();
  }
}

module.exports = { logJob };
