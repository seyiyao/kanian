const labelHelper = require('@utils/label.helper');
const {
  getPagination,
  buildPaginationMeta,
  buildQueryString
} = require('@utils/pagination.util');

module.exports = async (req, res) => {
  try {
    const { page, limit, offset } = getPagination(req.query.page, 15);

    // 🔢 COUNT
    const countResult = await req.pgClient.query(
      `
      SELECT COUNT(*)::int AS total
      FROM tickets
      WHERE tenant_id = $1
        AND status = 'archived'
      `,
      [req.tenant_id]
    );

    // 📦 LIST
    const { rows: tickets } = await req.pgClient.query(
      `
      SELECT t.*, tm.name AS assignee_team_name
      FROM tickets t
      LEFT JOIN teams tm ON t.assignee_team_id = tm.id
      WHERE t.tenant_id = $1
        AND t.status = 'archived'
      ORDER BY t.updated_at DESC
      LIMIT $2 OFFSET $3
      `,
      [req.tenant_id, limit, offset]
    );

    res.render('pages/lists/tasks-archive', {
      title: '📦 Archivierte Tickets',
      layout: 'layout',
      user: req.session.tenantUser,
      tickets,
      pagination: buildPaginationMeta(
        countResult.rows[0].total,
        page,
        limit
      ),
      queryString: buildQueryString(req.query),
      csrfToken: req.csrfToken(),
      ticketStatusLabel: labelHelper.ticketStatusLabel
    });

  } catch (err) {
    console.error('[Archivliste] Fehler:', err);
    req.flash('error', '❌ Fehler beim Laden der Archivliste.');
    res.redirect('/tasks/');
  }
};
