'use strict';

async function getTicketList({
  pgClient,
  tenantId,
  user,
  scope,
  query,
  pagination
}) {

  const { page, limit, offset } = pagination;

  const VALID_DB_STATUSES = [
    'open',
    'in_progress',
    'ready_for_review',
    'verified',
    'closed',
    'archived'
  ];

  const VALID_MANAGEMENT_FILTERS = [
    'overdue',
    'active'
  ];

  let statusFilter = null;

  if (query.status) {
    if (
      VALID_DB_STATUSES.includes(query.status) ||
      VALID_MANAGEMENT_FILTERS.includes(query.status)
    ) {
      statusFilter = query.status;
    }
  }

  const filters = {
    status: statusFilter,
    urgency: query.urgency || null,
    team: query.team || null
  };

  const mode = query.mode || 'list';

  let whereClauses = ['t.tenant_id = $1'];
  let values = [tenantId];
  let paramIndex = 2;

  /* =====================================================
     SCOPE FILTER
  ===================================================== */

  if (scope.type === 'own') {

    whereClauses.push(`
      (
        t.assignee_id = $${paramIndex}
        OR (
          t.created_by = $${paramIndex}
          AND t.assignee_id IS NULL
        )
      )
    `);

    values.push(user.id);
    paramIndex++;
  }

  else if (scope.type === 'teams') {

    whereClauses.push(`
      t.assignee_team_id IN (
        SELECT ut.team_id
        FROM user_teams ut
        WHERE ut.user_id = $${paramIndex}
          AND ut.tenant_id = $1
      )
    `);

    values.push(user.id);
    paramIndex++;
  }

  /* =====================================================
     STATUS FILTER
  ===================================================== */

  if (!filters.status) {
    whereClauses.push('t.status != \'archived\'');
  }

  if (filters.status) {

    if (filters.status === 'overdue') {
      whereClauses.push(`
        t.due_date IS NOT NULL
        AND t.due_date < NOW()
        AND t.status NOT IN ('verified', 'closed', 'archived')
      `);
    }

    else if (filters.status === 'active') {
      whereClauses.push(`
        t.status IN ('open','in_progress','ready_for_review')
      `);
    }

    else {
      whereClauses.push(`t.status = $${paramIndex}`);
      values.push(filters.status);
      paramIndex++;
    }
  }

  if (filters.urgency) {
    whereClauses.push(`t.urgency = $${paramIndex}`);
    values.push(filters.urgency);
    paramIndex++;
  }

  if (filters.team) {
    whereClauses.push(`t.assignee_team_id = $${paramIndex}`);
    values.push(filters.team);
    paramIndex++;
  }

  const whereSQL = `WHERE ${whereClauses.join(' AND ')}`;

  /* =====================================================
     COUNT
  ===================================================== */

  const countResult = await pgClient.query(
    `
    SELECT COUNT(*)::int AS total
    FROM tickets t
    ${whereSQL}
    `,
    values
  );

  /* =====================================================
     DATA
  ===================================================== */

  const ticketsQuery = `
    SELECT t.*, tm.name AS assignee_team_name
    FROM tickets t
    LEFT JOIN teams tm ON t.assignee_team_id = tm.id
    ${whereSQL}
    ORDER BY t.created_at DESC
    LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
  `;

  const { rows: tickets } = await pgClient.query(
    ticketsQuery,
    [...values, limit, offset]
  );

  return {
    tickets,
    total: countResult.rows[0].total,
    mode,
    filters
  };
}

module.exports = {
  getTicketList
};