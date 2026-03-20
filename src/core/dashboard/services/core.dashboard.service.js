'use strict';

/**
 * Core Dashboard Metrics
 * Liefert Plattform-KPIs für das Core Cockpit
 */

async function getCoreDashboardData(db) {

  const tenants =
    await db.query(`SELECT id FROM tenants`);

  const coreUsers =
    await db.query(`SELECT id FROM core_users`);

  const setupTokens =
    await db.query(`SELECT id FROM setup_tokens`);

  return {

    metrics: {

      tenantCount: tenants.rowCount || 0,

      coreUserCount: coreUsers.rowCount || 0,

      setupTokenCount: setupTokens.rowCount || 0

    }

  };

}

module.exports = {
  getCoreDashboardData
};