'use strict';

/**
 * =========================================================
 * 🔴 PHASE 4 – SLA READ-ONLY SERVICE
 * =========================================================
 *
 * ❗ Keine Persistenz
 * ❗ Keine Mutationen
 * ❗ Keine Statusänderung
 * ❗ Keine SLA-Felder speichern
 *
 * Nur Berechnung für Management & KPIs
 *
 * Self-Tasks werden ausgeschlossen.
 * Es zählen nur:
 *   - Tickets mit source_type = 'begehung'
 *   - ODER Tickets mit assignee_team_id IS NOT NULL
 *
 * =========================================================
 */

const { isUUID } = require('@utils/type.utils');

/**
 * 🔎 SLA-Übersicht für Management
 */
async function getSlaOverview(client, tenant_id) {
  if (!isUUID(tenant_id)) {
    throw new Error('Ungültige tenant_id');
  }

  const { rows } = await client.query(
    `
    SELECT
      COUNT(*) FILTER (
        WHERE t.status NOT IN ('closed','verified')
          AND t.sla_due_at IS NOT NULL
          AND t.sla_due_at < NOW()
      ) AS total_sla_violations,

      COUNT(*) FILTER (
        WHERE t.status NOT IN ('closed','verified')
          AND t.sla_due_at IS NOT NULL
      ) AS total_sla_relevant,

      COUNT(*) FILTER (
        WHERE t.status IN ('closed','verified')
          AND t.closed_at IS NOT NULL
      ) AS total_completed

    FROM tickets t
    WHERE t.tenant_id = $1

      -- ❗ Self-Tasks ausschließen
      AND (
            t.source_type = 'begehung'
            OR t.assignee_team_id IS NOT NULL
          )
    `,
    [tenant_id]
  );

  return rows[0];
}


/**
 * ⏱️ Reaktionszeit (erste Aktivität)
 *
 * MIN(th.created_at) - t.created_at
 */
async function getReactionTimes(client, tenant_id) {
  if (!isUUID(tenant_id)) {
    throw new Error('Ungültige tenant_id');
  }

  const { rows } = await client.query(
    `
    SELECT
      t.id,
      t.ticket_nr,
      MIN(th.created_at) - t.created_at AS reaction_time

    FROM tickets t
    JOIN ticket_history th
      ON th.ticket_id = t.id
     AND th.tenant_id = t.tenant_id

    WHERE t.tenant_id = $1

      -- Nur externe / Team Tickets
      AND (
            t.source_type = 'begehung'
            OR t.assignee_team_id IS NOT NULL
          )

    GROUP BY t.id, t.ticket_nr, t.created_at
    `,
    [tenant_id]
  );

  return rows;
}


/**
 * ⏳ Durchlaufzeit
 *
 * closed_at - created_at
 */
async function getCycleTimes(client, tenant_id) {
  if (!isUUID(tenant_id)) {
    throw new Error('Ungültige tenant_id');
  }

  const { rows } = await client.query(
    `
    SELECT
      t.id,
      t.ticket_nr,
      (t.closed_at - t.created_at) AS cycle_time

    FROM tickets t

    WHERE t.tenant_id = $1
      AND t.status IN ('closed','verified')
      AND t.closed_at IS NOT NULL

      -- Nur externe / Team Tickets
      AND (
            t.source_type = 'begehung'
            OR t.assignee_team_id IS NOT NULL
          )
    `,
    [tenant_id]
  );

  return rows;
}


/**
 * 🚨 Live SLA-Verstöße
 *
 * status NOT IN ('closed','verified')
 * AND sla_due_at < NOW()
 */
async function getLiveSlaViolations(client, tenant_id) {
  if (!isUUID(tenant_id)) {
    throw new Error('Ungültige tenant_id');
  }

  const { rows } = await client.query(
    `
    SELECT
      t.id,
      t.ticket_nr,
      t.title,
      t.sla_due_at,
      NOW() - t.sla_due_at AS overdue_duration

    FROM tickets t

    WHERE t.tenant_id = $1
      AND t.status NOT IN ('closed','verified')
      AND t.sla_due_at IS NOT NULL
      AND t.sla_due_at < NOW()

      -- Self-Tasks ausgeschlossen
      AND (
            t.source_type = 'begehung'
            OR t.assignee_team_id IS NOT NULL
          )

    ORDER BY t.sla_due_at ASC
    `,
    [tenant_id]
  );

  return rows;
}


module.exports = {
  getSlaOverview,
  getReactionTimes,
  getCycleTimes,
  getLiveSlaViolations
};