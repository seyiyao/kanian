// 📄 src/modules/tasks/models/read/ticket.detail.read.model.js

const { isUUID } = require('@utils/type.utils');

/**
 * Ticket-Detail inkl. Kommentare & Attachments
 * (bereinigt – nur aktive Module)
 */
async function getDetail(client, idOrNr, tenant_id) {
  if (!isUUID(tenant_id)) throw new Error('Ungültige tenant_id');

  /* =========================================================
   * 1️⃣ Ticket laden
   * ========================================================= */

  const ticketResult = await client.query(
    `
    SELECT 
      t.*,
      t.tenant_slug,
      t.source_type,
      t.ticket_nr,
      tm.name AS assignee_team_name
    FROM tickets t
    LEFT JOIN teams tm 
      ON t.assignee_team_id = tm.id
    WHERE (
      ($1 ~* '^[0-9a-fA-F-]{36}$' AND t.id = $1::uuid)
      OR t.ticket_nr = $1
    )
      AND t.tenant_id = $2
    LIMIT 1;
    `,
    [idOrNr, tenant_id]
  );

  const ticket = ticketResult.rows[0];
  if (!ticket) return null;

  /* =========================================================
   * 2️⃣ Kommentare laden
   * ========================================================= */

  const commentsResult = await client.query(
    `
    SELECT 
      tc.id,
      tc.ticket_id,
      tc.user_id,
      tc.comment,
      tc.created_at,
      tc.tenant_id,
      tc.tenant_slug,
      u.name AS user_name
    FROM ticket_comments tc
    LEFT JOIN users u 
      ON tc.user_id = u.id
    WHERE tc.ticket_id = $1
    ORDER BY tc.created_at ASC;
    `,
    [ticket.id]
  );

  ticket.comments = commentsResult.rows;

  /* =========================================================
   * 3️⃣ Attachments laden (Single Source)
   * ========================================================= */

  const { rows: uploads } = await client.query(
    `
    SELECT 
      id,
      module,
      entity_id,
      filename,
      web_path,
      file_mime,
      uploaded_at,
      uploaded_by
    FROM uploads
    WHERE tenant_id = $2
      AND archived_at IS NULL
      AND (
        (module = 'tickets' AND entity_id = $1)
        OR
        (module = 'ticket_comments' AND entity_id IN (
          SELECT id 
          FROM ticket_comments 
          WHERE ticket_id = $1
        ))
      )
    ORDER BY uploaded_at ASC;
    `,
    [ticket.id, tenant_id]
  );

  ticket.attachments = uploads;

  return ticket;
}

module.exports = {
  getDetail
};