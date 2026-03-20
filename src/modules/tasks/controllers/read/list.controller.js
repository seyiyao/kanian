'use strict';

const Team = require('@tenant/models/team.model');
const labelHelper = require('@utils/label.helper');
const {
  getPagination,
  buildPaginationMeta,
  buildQueryString
} = require('@utils/pagination.util');

const { getTaskScope } =
  require('@utils/scope/access.scope.util');

const {
  getTicketList
} = require('@tasks/services/ticket/ticket.list.read.service');

module.exports = async (req, res) => {

  try {

    const user = req.session.tenantUser;
    if (!user) return res.redirect('/auth/login');

    const scope = getTaskScope(user);
    if (scope.type === 'none') {
      return res.redirect('/admin');
    }

    const pagination = getPagination(req.query.page, 15);

    const {
      tickets,
      total,
      mode
    } = await getTicketList({
      pgClient: req.pgClient,
      tenantId: req.tenant_id,
      user,
      scope,
      query: req.query,
      pagination
    });

    const teams =
      await Team.getAllByTenant(req.pgClient, req.tenant_id);

      res.render('pages/lists/tasks-list', {
        title: '🎫 Aufgabenübersicht',
        workspaceTitle: 'Aufgabenübersicht',
        workspaceSubtitle: 'Zentrale Filter- und Exportansicht',
        workspaceIcon: '📊',
        layout: 'layout',
        context: 'tasks',
        currentPath: '/tasks/list',
        user,
        scope,
        tickets,
        mode,
        teams,
        pagination: buildPaginationMeta(
          total,
          pagination.page,
          pagination.limit
        ),
        queryString: buildQueryString(req.query),
        query: req.query,
        success: req.flash('success'),
        error: req.flash('error'),
        csrfToken: req.csrfToken(),
        ticketStatusLabel: labelHelper.ticketStatusLabel
      });

  } catch (err) {

    console.error('[Tickets List] Fehler:', err);

    req.flash('error', '❌ Fehler beim Laden der Tickets.');
    res.redirect('/tasks');
  }
};