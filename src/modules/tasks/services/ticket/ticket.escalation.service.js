'use strict';

const notificationService = require('@tenant/services/notification.service');

/**
 * 🔥 Governance Escalation (Visibility only)
 */
async function escalateOpenGovernanceTickets({
  pgClient,
  tenant_id,
  days = 7
}) {

  // --------------------------------------------------
  // 1️⃣ Finde alte offene Tickets (aus Fragen)
  // --------------------------------------------------
  const { rows: tickets } = await pgClient.query(
    `
    SELECT id, ticket_nr, created_at
    FROM tickets
    WHERE tenant_id = $1
      AND source_type = 'frage'
      AND status = 'open'
      AND created_at < NOW() - INTERVAL '${days} days'
    `,
    [tenant_id]
  );

  if (!tickets.length) return;

  // --------------------------------------------------
  // 2️⃣ Finde Management User
  // --------------------------------------------------
  const { rows: managers } = await pgClient.query(
    `
    SELECT u.id
    FROM users u
    JOIN roles r ON r.id = u.role_id
    WHERE u.tenant_id = $1
      AND LOWER(r.name) IN ('pdl', 'einrichtungsleitung', 'management')
      AND u.active = true
    `,
    [tenant_id]
  );

  if (!managers.length) return;

  // --------------------------------------------------
  // 3️⃣ Notification senden
  // --------------------------------------------------
  for (const t of tickets) {
    for (const m of managers) {

      await notificationService.createInAppNotification(
        pgClient,
        tenant_id,
        m.id,
        `⚠️ Governance-Ticket ${t.ticket_nr} seit ${days}+ Tagen offen`,
        `/tasks/${t.id}`,
        { push: false }
      );

    }
  }
}

module.exports = {
  escalateOpenGovernanceTickets
};