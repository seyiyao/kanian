'use strict';

module.exports = async function getSlaWarnings(pgClient, tenantId) {

  const { rows } = await pgClient.query(
    `
    SELECT COUNT(*) AS stale
    FROM tickets
    WHERE tenant_id = $1
      AND status NOT IN ('closed', 'verified')
      AND updated_at < NOW() - INTERVAL '7 days'
    `,
    [tenantId]
  );

  return {
    staleTickets: Number(rows[0]?.stale || 0)
  };
};
