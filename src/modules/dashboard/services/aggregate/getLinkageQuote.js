'use strict';

module.exports = async function getLinkageQuote(pgClient, tenantId) {

  const { rows } = await pgClient.query(
    `
    SELECT
      COUNT(*)                           AS total,
      COUNT(ticket_id)                   AS linked
    FROM begehungen_massnahmen
    WHERE mandant_id = $1
    `,
    [tenantId]
  );

  const total = Number(rows[0]?.total || 0);
  const linked = Number(rows[0]?.linked || 0);

  const percentage =
    total > 0
      ? Math.round((linked / total) * 100)
      : 0;

  return {
    total,
    linked,
    percentage
  };
};
