'use strict';

module.exports = async function getTaskSummary(
  pgClient,
  tenantId,
  user,
  scope
) {

  if (!scope || scope.type === 'none') {
    return zero();
  }

  let base;

  /* =====================================================
   * 🔹 OWN (employee + expert)
   * ===================================================== */
  if (scope.type === 'own') {

    const { rows } = await pgClient.query(
      `
      SELECT
        COUNT(*) FILTER (WHERE status = 'open')        AS open,
        COUNT(*) FILTER (WHERE status = 'in_progress') AS in_progress,
        COUNT(*) FILTER (WHERE status = 'ready_for_review') AS review,
        COUNT(*) FILTER (WHERE status = 'closed')      AS closed,
        COUNT(*) FILTER (
          WHERE due_date IS NOT NULL
            AND due_date < NOW()
            AND status NOT IN ('closed','verified','archived')
        ) AS overdue
      FROM tickets
      WHERE tenant_id = $1
        AND status <> 'archived'
        AND (
              assignee_id = $2
              OR (
                   created_by = $2
                   AND assignee_id IS NULL
                 )
            )
      `,
      [tenantId, user.id]
    );

    base = rows[0];
  }

  /* =====================================================
   * 🔹 TEAMS (lead)
   * ===================================================== */
  else if (scope.type === 'teams') {

    const { rows } = await pgClient.query(
      `
      SELECT
        COUNT(*) FILTER (WHERE t.status = 'open') AS open,
        COUNT(*) FILTER (WHERE t.status = 'in_progress') AS in_progress,
        COUNT(*) FILTER (WHERE t.status = 'ready_for_review') AS review,
        COUNT(*) FILTER (WHERE t.status = 'closed') AS closed,
        COUNT(*) FILTER (
          WHERE t.due_date IS NOT NULL
            AND t.due_date < NOW()
            AND t.status NOT IN ('closed','verified','archived')
        ) AS overdue
      FROM tickets t
      WHERE t.tenant_id = $1
        AND t.status <> 'archived'
        AND t.assignee_team_id IN (
          SELECT ut.team_id
          FROM user_teams ut
          WHERE ut.user_id = $2
            AND ut.tenant_id = $1
        )
      `,
      [tenantId, user.id]
    );

    base = rows[0];
  }

  /* =====================================================
   * 🔹 TENANT (management + qm)
   * ===================================================== */
  else if (scope.type === 'tenant') {

    const { rows } = await pgClient.query(
      `
      SELECT
        COUNT(*) FILTER (WHERE status = 'open')        AS open,
        COUNT(*) FILTER (WHERE status = 'in_progress') AS in_progress,
        COUNT(*) FILTER (WHERE status = 'ready_for_review') AS review,
        COUNT(*) FILTER (WHERE status = 'closed')      AS closed,
        COUNT(*) FILTER (
          WHERE due_date IS NOT NULL
            AND due_date < NOW()
            AND status NOT IN ('closed','verified','archived')
        ) AS overdue
      FROM tickets
      WHERE tenant_id = $1
        AND status <> 'archived'
      `,
      [tenantId]
    );

    base = rows[0];
  }

  else {
    return zero();
  }

  if (!base) base = {};

  const openRaw = Number(base.open) || 0;
  const in_progress = Number(base.in_progress) || 0;
  const review = Number(base.review) || 0;
  const closed = Number(base.closed) || 0;
  const overdue = Number(base.overdue) || 0;

  const open = openRaw + in_progress + review;
  const totalWithClosed = open + closed;

  const archiveRate =
    totalWithClosed > 0
      ? Math.round((closed / totalWithClosed) * 100)
      : 0;

  return {
    open,
    openRaw,
    in_progress,
    review,
    overdue,
    closed,
    reviewCount: review,
    overdueCount: overdue,
    archiveRate
  };
};

function zero() {
  return {
    open: 0,
    openRaw: 0,
    in_progress: 0,
    review: 0,
    overdue: 0,
    closed: 0,
    reviewCount: 0,
    overdueCount: 0,
    archiveRate: 0
  };
}