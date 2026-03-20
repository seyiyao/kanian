const { isUUID } = require('@utils/type.utils');

/**
 * 📊 Dashboard KPIs (inkl. ready_for_review)
 */
async function getKPIs(client, tenantId) {
  if (!isUUID(tenantId)) throw new Error('Ungültige tenant_id');

  const { rows } = await client.query(
    `
    SELECT
      COUNT(*) FILTER (WHERE status = 'open')                AS open,
      COUNT(*) FILTER (WHERE status = 'in_progress')         AS in_progress,
      COUNT(*) FILTER (WHERE status = 'ready_for_review')    AS ready_for_review,
      COUNT(*) FILTER (WHERE status = 'verified')            AS verified,
      COUNT(*) FILTER (WHERE status = 'closed')              AS closed,

      COUNT(*) FILTER (
        WHERE due_date IS NOT NULL
          AND due_date < NOW()
          AND status NOT IN ('closed', 'verified')
      ) AS overdue

    FROM tickets
    WHERE tenant_id = $1
    `,
    [tenantId]
  );

  return rows[0];
}

module.exports = {
  getKPIs
};
