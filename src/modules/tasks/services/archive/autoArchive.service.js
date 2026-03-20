async function autoArchiveClosedTickets(pgClient, tenantId, days = 90) {
    const result = await pgClient.query(
      `
      UPDATE tickets
      SET status = 'archived',
          updated_at = NOW()
      WHERE tenant_id = $1
        AND status = 'closed'
        AND closed_at IS NOT NULL
        AND closed_at < NOW() - ($2 || ' days')::interval
      RETURNING id, ticket_nr
      `,
      [tenantId, days]
    );
  
    return result.rows;
  }
  
  module.exports = { autoArchiveClosedTickets };
  