// 📄 ticket.history.model.js
const { isUUID } = require('@utils/type.utils');

/**
 * 🧾 History-Eintrag schreiben
 */
async function logHistory(client, data) {
  if (!isUUID(data.tenant_id)) {
    throw new Error('Ungültige tenant_id');
  }

  await client.query(
    `
    INSERT INTO ticket_history (
      id,
      tenant_id,
      ticket_id,
      user_id,
      field,
      old_value,
      new_value
    )
    VALUES (
      gen_random_uuid(),
      $1,
      $2,
      $3,
      $4,
      $5,
      $6
    )
    `,
    [
      data.tenant_id,
      data.ticket_id,
      data.user_id,
      data.field,
      data.old_value,
      data.new_value
    ]
  );
}

/**
 * 📜 History eines Tickets
 */
async function findHistory(
  client,
  {
    tenant_id,
    ticket_id
  }
) {
  if (!isUUID(ticket_id)) {
    throw new Error('Ungültige Ticket-ID');
  }

  const { rows } = await client.query(
    `
    SELECT
      th.*,
      u.name AS user_name
    FROM ticket_history th
    JOIN tickets t
      ON t.id = th.ticket_id
    LEFT JOIN users u
      ON th.user_id = u.id
    WHERE th.ticket_id = $1
      AND t.tenant_id = $2
    ORDER BY th.created_at ASC
    `,
    [
      ticket_id, // $1
      tenant_id  // $2
    ]
  );

  return rows;
}

/**
 * 🧠 Erweiterte Task-History (inkl. Kommentar-Nähe)
 */
async function getTaskHistory(client, tenant_id, ticket_id) {
  if (!isUUID(tenant_id)) {
    throw new Error('Ungültige tenant_id');
  }
  if (!isUUID(ticket_id)) {
    throw new Error('Ungültige Ticket-ID');
  }

  const { rows } = await client.query(
    `
    SELECT
      th.id,
      th.created_at,
      th.field,
      th.old_value,
      th.new_value,
      th.user_id,
      u.name AS user_name,

      (
        SELECT tc.comment
        FROM ticket_comments tc
        WHERE tc.tenant_id = th.tenant_id
          AND tc.ticket_id = th.ticket_id
          AND tc.user_id = th.user_id
          AND tc.created_at BETWEEN
              (th.created_at - INTERVAL '2 minutes')
              AND
              (th.created_at + INTERVAL '2 minutes')
        ORDER BY ABS(
          EXTRACT(EPOCH FROM (tc.created_at - th.created_at))
        ) ASC
        LIMIT 1
      ) AS comment
    FROM ticket_history th
    LEFT JOIN users u ON u.id = th.user_id
    WHERE th.tenant_id = $1
      AND th.ticket_id = $2
    ORDER BY th.created_at ASC
    `,
    [tenant_id, ticket_id]
  );

  return rows;
}

module.exports = {
  logHistory,
  findHistory,
  getTaskHistory
};
