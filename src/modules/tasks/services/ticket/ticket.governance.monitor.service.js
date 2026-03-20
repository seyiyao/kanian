'use strict';

const { isUUID } = require('@utils/type.utils');

/**
 * =========================================================
 * 🔴 GOVERNANCE MONITOR SERVICE (READ-ONLY)
 * =========================================================
 *
 * ❗ Keine Persistenz
 * ❗ Keine Mutation
 * ❗ Kein Alert-Level
 * ❗ Kein Background-Job notwendig
 *
 * Liefert nur Governance-Sicht für Management.
 *
 * =========================================================
 */

/**
 * 🚨 Überfällige Tickets (Due Date Eskalation)
 */
async function getOverdueTickets(client, tenant_id) {
  if (!isUUID(tenant_id)) {
    throw new Error('Ungültige tenant_id');
  }

  const { rows } = await client.query(
    `
    SELECT
      t.id,
      t.ticket_nr,
      t.title,
      t.status,
      t.due_date,
      NOW() - t.due_date AS overdue_duration,
      t.assignee_id,
      t.assignee_team_id

    FROM tickets t

    WHERE t.tenant_id = $1
      AND t.due_date IS NOT NULL
      AND t.due_date < NOW()
      AND t.status NOT IN ('closed','verified','archived')

    ORDER BY t.due_date ASC
    `,
    [tenant_id]
  );

  return rows;
}

/**
 * 💤 Untätige Tickets (keine Aktivität)
 */
async function getInactiveTickets(client, tenant_id, days = 5) {
  if (!isUUID(tenant_id)) {
    throw new Error('Ungültige tenant_id');
  }

  const { rows } = await client.query(
    `
    SELECT
      t.id,
      t.ticket_nr,
      t.title,
      t.status,
      t.updated_at,
      NOW() - t.updated_at AS inactivity_duration

    FROM tickets t

    WHERE t.tenant_id = $1
      AND t.status IN ('open','in_progress','ready_for_review')
      AND t.updated_at < NOW() - ($2 || ' days')::interval

    ORDER BY t.updated_at ASC
    `,
    [tenant_id, days]
  );

  return rows;
}

/**
 * 📊 Eskalations-Übersicht (kompakt)
 */
async function getEscalationOverview(client, tenant_id) {
  if (!isUUID(tenant_id)) {
    throw new Error('Ungültige tenant_id');
  }

  const { rows } = await client.query(
    `
    SELECT
      COUNT(*) FILTER (
        WHERE due_date IS NOT NULL
          AND due_date < NOW()
          AND status NOT IN ('closed','verified','archived')
      ) AS total_overdue,

      COUNT(*) FILTER (
        WHERE status IN ('open','in_progress','ready_for_review')
          AND updated_at < NOW() - INTERVAL '5 days'
      ) AS total_inactive

    FROM tickets
    WHERE tenant_id = $1
    `,
    [tenant_id]
  );

  return rows[0];
}

async function getUnassignedTickets(client, tenant_id) {
    if (!isUUID(tenant_id)) {
      throw new Error('Ungültige tenant_id');
    }
  
    const { rows } = await client.query(
      `
      SELECT
        t.id,
        t.ticket_nr,
        t.title,
        t.created_at,
        NOW() - t.created_at AS unassigned_duration
  
      FROM tickets t
  
      WHERE t.tenant_id = $1
        AND t.assignee_id IS NULL
        AND t.created_at < NOW() - INTERVAL '3 days'
        AND t.status NOT IN ('closed','verified','archived')
  
      ORDER BY t.created_at ASC
      `,
      [tenant_id]
    );
  
    return rows;
  }
module.exports = {
  getOverdueTickets,
  getInactiveTickets,
  getEscalationOverview,
    getUnassignedTickets
};