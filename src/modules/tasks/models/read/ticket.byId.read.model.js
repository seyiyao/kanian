const { isUUID } = require('@utils/type.utils');

async function getById(client, ticketId, tenant_id) {
  if (!isUUID(ticketId)) throw new Error('Ungültige Ticket-ID');
  if (!isUUID(tenant_id)) throw new Error('Ungültige tenant_id');

  const { rows } = await client.query(`
    SELECT *
    FROM tickets
    WHERE id = $1
      AND tenant_id = $2
    LIMIT 1
  `, [ticketId, tenant_id]);

  return rows[0] || null;
}

module.exports = { getById };
