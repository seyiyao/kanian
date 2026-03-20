'use strict';

module.exports = async function getTrendComparison(pgClient, tenantId) {

  const { rows } = await pgClient.query(
    `
    WITH periods AS (
      SELECT
        CASE
          WHEN created_at >= NOW() - INTERVAL '30 days'
            THEN 'current'
          WHEN created_at >= NOW() - INTERVAL '60 days'
            THEN 'previous'
        END AS period
      FROM tickets
      WHERE tenant_id = $1
        AND created_at >= NOW() - INTERVAL '60 days'
    )
    SELECT
      COUNT(*) FILTER (WHERE period = 'current')  AS current,
      COUNT(*) FILTER (WHERE period = 'previous') AS previous
    FROM periods
    `,
    [tenantId]
  );

  const current = Number(rows[0]?.current || 0);
  const previous = Number(rows[0]?.previous || 0);

  let delta = 0;

  if (previous > 0) {
    delta = Math.round(((current - previous) / previous) * 100);
  }

  return {
    current,
    previous,
    delta
  };
};
