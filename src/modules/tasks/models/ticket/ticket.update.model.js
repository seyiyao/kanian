// 📄 ticket.update.model.js
const { isUUID } = require('@utils/type.utils');

/**
 * 🔄 Ticket-Status ändern
 */
async function updateStatus(client, tenantId, idOrNr, newStatus, userId, oldStatus) {
  const result = await client.query(
    `
    UPDATE tickets
    SET status = $3,
        updated_at = NOW(),
        closed_at = CASE WHEN $3 = 'closed' THEN NOW() ELSE closed_at END,
        verified_at = CASE WHEN $3 = 'verified' THEN NOW() ELSE verified_at END,
        verified_by = CASE WHEN $3 = 'verified' THEN $4 ELSE verified_by END
    WHERE tenant_id = $1
      AND (
        ($2 ~* '^[0-9a-fA-F-]{36}$' AND id = $2::uuid)
        OR ticket_nr = $2
      )
      AND status = $5
    RETURNING id, status, updated_at, closed_at, source_type, source_id, ticket_nr
    `,
    [tenantId, idOrNr, newStatus, userId, oldStatus]
  );

  return result.rows[0] || null;
}

/**
 * 🗂️ Ticket archivieren / wiederherstellen
 */
async function setArchived(client, idOrNr, tenantId, state) {
  if (!isUUID(tenantId)) {
    throw new Error('Ungültige tenant_id beim Archivieren');
  }

  const result = await client.query(
    `
    UPDATE tickets
    SET archived = $1,
        archived_at = CASE WHEN $1 THEN NOW() ELSE NULL END,
        updated_at = NOW()
    WHERE tenant_id = $3
      AND (
        ($2 ~* '^[0-9a-fA-F-]{8}-[0-9a-fA-F-]{4}-[0-9a-fA-F-]{4}-[0-9a-fA-F-]{12}$'
          AND id = $2::uuid)
        OR ticket_nr = $2
      )
    RETURNING *
    `,
    [state, idOrNr, tenantId]
  );

  return result.rows[0] || null;
}

/**
 * 👥 Ticket einem Team zuweisen
 */
async function assignToTeam(client, idOrNr, tenantId, teamId) {
  if (!isUUID(tenantId)) {
    throw new Error('Ungültige tenant_id');
  }

  const result = await client.query(
    `
    UPDATE tickets
    SET assignee_team_id = CASE
        WHEN $1 ~* '^[0-9a-fA-F-]{8}-[0-9a-fA-F-]{4}-[0-9a-fA-F-]{4}-[0-9a-fA-F-]{12}$'
          THEN $1::uuid
        ELSE NULL
      END,
      updated_at = NOW()
    WHERE tenant_id = $2
      AND (
        ($3 ~* '^[0-9a-fA-F-]{8}-[0-9a-fA-F-]{4}-[0-9a-fA-F-]{4}-[0-9a-fA-F-]{12}$'
          AND id = $3::uuid)
        OR ticket_nr = $3
      )
    RETURNING *
    `,
    [teamId, tenantId, idOrNr]
  );

  return result.rows[0] || null;
}

/**
 * 🧑 Ticket Benutzer neu zuweisen
 */
async function assignToUser(client, ticketId, tenantId, userId, oldAssignee) {
  if (!isUUID(ticketId) || !isUUID(tenantId) || !isUUID(userId)) {
    throw new Error('Ungültige IDs für assignToUser');
  }

  const { rows } = await client.query(
    `
    UPDATE tickets
    SET assignee_id = $3,
        updated_at = NOW()
    WHERE id = $1
      AND tenant_id = $2
      AND (
        assignee_id IS NOT DISTINCT FROM $4
      )
    RETURNING *
    `,
    [ticketId, tenantId, userId, oldAssignee]
  );

  return rows[0] || null;
}

/**
 * 🏃 Ticket übernehmen (race-sicher)
 */
async function takeTicket(client, ticketId, tenantId, userId) {
  if (!isUUID(ticketId) || !isUUID(tenantId) || !isUUID(userId)) {
    throw new Error('Ungültige IDs für takeTicket');
  }

  const { rows } = await client.query(
    `
    UPDATE tickets
    SET assignee_id = $3,
        updated_at = NOW()
    WHERE id = $1
      AND tenant_id = $2
      AND (assignee_id IS NULL OR assignee_id = $3)
    RETURNING *
    `,
    [ticketId, tenantId, userId]
  );

  return rows[0] || null;
}

module.exports = {
  updateStatus,
  setArchived,
  assignToTeam,
  assignToUser,
  takeTicket
};
