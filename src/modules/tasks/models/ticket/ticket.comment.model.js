// 📄 ticket.comment.model.js
const { isUUID } = require('@utils/type.utils');


/**
 * 💬 Kommentar hinzufügen
 */
async function addComment(client, data) {
  if (!isUUID(data.tenant_id)) throw new Error('Ungültige tenant_id');
  if (!isUUID(data.user_id)) throw new Error('Ungültige Benutzer-ID');

  const result = await client.query(
    `
    INSERT INTO ticket_comments (id, tenant_id, ticket_id, user_id, comment, attachments)
    VALUES (
      gen_random_uuid(),
      $1,
      (
        SELECT id FROM tickets
        WHERE tenant_id = $1
          AND (
            ($2 ~* '^[0-9a-fA-F-]{36}$' AND id = $2::uuid)
            OR ticket_nr = $2
          )
        LIMIT 1
      ),
      $3, $4, $5
    )
    RETURNING *;
    `,
    [
      data.tenant_id,
      data.ticket_id,
      data.user_id,
      data.comment,
      JSON.stringify(Array.isArray(data.attachments) ? data.attachments : [])
    ]
  );

  if (!result.rows[0]) {
    throw new Error('Kommentar konnte nicht gespeichert werden');
  }

  return result.rows[0];
}

module.exports = { addComment };
