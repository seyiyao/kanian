'use strict';

const { isUUID } = require('@utils/type.utils');

/**
 * Alle Tickets abrufen
 */
async function findAll(client, tenant_id) {
  if (!isUUID(tenant_id)) throw new Error('Ungültige tenant_id');

  const result = await client.query(`
    SELECT
      t.*,
      t.ticket_nr,
      u.name AS assignee_name,
      tm.name AS assignee_team_name
    FROM tickets t
    LEFT JOIN users u ON t.assignee_id = u.id
    LEFT JOIN teams tm ON t.assignee_team_id = tm.id
    WHERE t.tenant_id = $1
      AND t.status <> 'archived'
    ORDER BY t.created_at DESC, t.id DESC
  `, [tenant_id]);

  return result.rows;
}


/**
 * Tickets nach Status filtern
 */
async function findByStatus(client, tenant_id, status) {
  if (!isUUID(tenant_id)) throw new Error('Ungültige tenant_id');

  const result = await client.query(`
    SELECT
      t.*,
      t.ticket_nr,
      tm.name AS assignee_team_name
    FROM tickets t
    LEFT JOIN teams tm ON t.assignee_team_id = tm.id
    WHERE t.tenant_id = $1
      AND t.status = $2
    ORDER BY t.created_at DESC, t.id DESC
  `, [tenant_id, status]);

  return result.rows;
}


async function findMyTickets(client, tenant_id, user_id, statusFilter = null) {
  if (!isUUID(tenant_id)) throw new Error('Ungültige tenant_id');
  if (!isUUID(user_id)) throw new Error('Ungültige Benutzer-ID');

  let whereExtra = '';

  if (statusFilter === 'open') {
    whereExtra = `
      AND t.status IN ('open','in_progress','ready_for_review','reopened')
    `;
  }

  if (statusFilter === 'closed') {
    whereExtra = `
      AND t.status = 'closed'
    `;
  }

  if (statusFilter === 'overdue') {
    whereExtra = `
      AND t.status <> 'closed'
      AND t.due_date IS NOT NULL
      AND t.due_date < NOW()
    `;
  }

  if (statusFilter === 'week') {
    whereExtra = `
      AND t.status <> 'closed'
      AND t.due_date IS NOT NULL
      AND t.due_date >= CURRENT_DATE
      AND t.due_date <= CURRENT_DATE + INTERVAL '7 days'
    `;
  }

  const { rows } = await client.query(`
    SELECT
      t.*,
      t.ticket_nr,
      u.name AS assignee_name,
      tm.name AS assignee_team_name
    FROM tickets t
    LEFT JOIN users u ON t.assignee_id = u.id
    LEFT JOIN teams tm ON t.assignee_team_id = tm.id
    WHERE t.tenant_id = $1
      AND t.assignee_id = $2
      AND t.status <> 'archived'
      ${whereExtra}
    ORDER BY t.created_at DESC, t.id DESC
  `, [tenant_id, user_id]);

  return rows;
}


/**
 * Tickets eines Teams abrufen
 */
async function findTicketsForTeam(client, tenantId, teamId) {
  if (!isUUID(tenantId)) throw new Error('Ungültige tenant_id');
  if (!isUUID(teamId)) throw new Error('Ungültige Team-ID');

  const { rows } = await client.query(`
    SELECT
      t.*,
      t.ticket_nr,
      u.name  AS assignee_name,
      tm.name AS assignee_team_name
    FROM tickets t
    LEFT JOIN users u ON t.assignee_id = u.id
    LEFT JOIN teams tm ON t.assignee_team_id = tm.id
    WHERE t.tenant_id = $1
      AND t.assignee_team_id = $2
      AND t.status <> 'archived'
    ORDER BY t.created_at DESC, t.id DESC
  `, [tenantId, teamId]);

  return rows;
}


/**
 * Unzugewiesene Tickets abrufen
 */
async function findUnassigned(client, tenant_id) {
  if (!isUUID(tenant_id)) throw new Error('Ungültige tenant_id');

  const { rows } = await client.query(`
    SELECT
      t.*,
      t.ticket_nr,
      u.name  AS assignee_name,
      tm.name AS assignee_team_name
    FROM tickets t
    LEFT JOIN users u ON t.assignee_id = u.id
    LEFT JOIN teams tm ON t.assignee_team_id = tm.id
    WHERE t.tenant_id = $1
      AND t.assignee_id IS NULL
      AND t.assignee_team_id IS NULL
      AND t.status <> 'archived'
    ORDER BY t.created_at DESC, t.id DESC
  `, [tenant_id]);

  return rows;
}


/**
 * Tickets aller Teams eines Users abrufen
 */
async function findTicketsForUserTeams(client, tenantId, userId) {
  if (!isUUID(tenantId)) throw new Error('Ungültige tenant_id');
  if (!isUUID(userId)) throw new Error('Ungültige user_id');

  const { rows } = await client.query(`
    SELECT
      t.*,
      t.ticket_nr,
      u.name  AS assignee_name,
      tm.name AS assignee_team_name
    FROM tickets t
    LEFT JOIN users u ON t.assignee_id = u.id
    LEFT JOIN teams tm ON t.assignee_team_id = tm.id
    WHERE t.tenant_id = $1
      AND t.status <> 'archived'
      AND t.assignee_team_id IN (
        SELECT ut.team_id
        FROM user_teams ut
        WHERE ut.user_id = $2
      )
      AND (
        t.assignee_id IS NULL
        OR t.assignee_id <> $2
      )
    ORDER BY t.created_at DESC, t.id DESC
  `, [tenantId, userId]);

  return rows;
}


/**
 * Vom User erstellte Tickets
 */
async function findCreatedTickets(client, tenant_id, user_id) {
  if (!isUUID(tenant_id)) throw new Error('Ungültige tenant_id');
  if (!isUUID(user_id)) throw new Error('Ungültige Benutzer-ID');

  const { rows } = await client.query(`
    SELECT
      t.*,
      t.ticket_nr,
      u.name  AS assignee_name,
      tm.name AS assignee_team_name
    FROM tickets t
    LEFT JOIN users u ON t.assignee_id = u.id
    LEFT JOIN teams tm ON t.assignee_team_id = tm.id
    WHERE t.tenant_id = $1
      AND t.created_by = $2
      AND t.status <> 'archived'
    ORDER BY t.created_at DESC, t.id DESC
  `, [tenant_id, user_id]);

  return rows;
}


module.exports = {
  findAll,
  findByStatus,
  findMyTickets,
  findTicketsForTeam,
  findUnassigned,
  findTicketsForUserTeams,
  findCreatedTickets
};