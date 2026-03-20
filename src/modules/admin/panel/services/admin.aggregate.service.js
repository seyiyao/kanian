'use strict';

/**
 * Admin Aggregate Service
 *
 * Verantwortlich für Aggregationslogik
 * des Admin Cockpits.
 *
 * Architektur:
 * Controller → Service → DB
 */

async function getAdminDashboardData(client, tenantId) {

  if (!client) {
    throw new Error('AdminAggregateService: pgClient fehlt');
  }

  if (!tenantId) {
    throw new Error('AdminAggregateService: tenantId fehlt');
  }

  const [
    usersRes,
    rolesRes,
    teamsRes,
    auditRes
  ] = await Promise.all([

    client.query(`
      SELECT
        id,
        name,
        email,
        role_id
      FROM users
      WHERE tenant_id = $1
      ORDER BY name ASC
    `, [tenantId]),


    client.query(`
      SELECT
        id,
        name
      FROM roles
      ORDER BY name
    `),


    client.query(`
      SELECT
        id,
        name
      FROM teams
      WHERE tenant_id = $1
      ORDER BY name
    `, [tenantId]).catch(() => ({ rows: [] })),


    client.query(`
      SELECT
        action,
        created_at
      FROM audit_logs
      WHERE tenant_id = $1
      ORDER BY created_at DESC
      LIMIT 5
    `, [tenantId]).catch(() => ({ rows: [] }))

  ]);

  return {

    users: usersRes.rows || [],
    roles: rolesRes.rows || [],
    teams: teamsRes.rows || [],

    metrics: {
      userCount: usersRes.rowCount || 0,
      roleCount: rolesRes.rowCount || 0,
      teamCount: teamsRes.rowCount || 0
    },

    recentAuditEvents: auditRes.rows || []

  };

}

module.exports = {
  getAdminDashboardData
};