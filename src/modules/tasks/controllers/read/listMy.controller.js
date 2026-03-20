'use strict';

const model = require('@tasks-models/tickets.model');
const labelHelper = require('@utils/label.helper');
const {
  hasSeenTasksIntro,
  markTasksIntroSeen
} = require('@utils/user-intro.util');
const { getTaskScope } =
  require('@utils/scope/access.scope.util');

module.exports = async (req, res) => {

  try {

    const user = req.session.tenantUser;
    if (!user) return res.redirect('/auth/login');

    const scope = getTaskScope(user);

    const userId = user.id;
    const statusFilter = req.query.status || null;

    const tickets =
      await model.read.ticketListRead.findMyTickets(
        req.pgClient,
        req.tenant_id,
        userId,
        statusFilter
      );

    let showTasksIntro = false;

    if (scope.type === 'own') {
      showTasksIntro =
        !(await hasSeenTasksIntro(req.pgClient, userId));

      if (showTasksIntro) {
        await markTasksIntroSeen(req.pgClient, userId);
      }
    }

    res.render('pages/lists/tasks-my', {
      layout: 'layout',
      context: 'tasks',
      currentPath: '/tasks/my',
      user,
      scope,
      tickets,
      query: req.query,
      showTasksIntro,
      taskLabel: labelHelper.taskLabel,
      ticketStatusLabel: labelHelper.ticketStatusLabel,
      success: req.flash('success'),
      error: req.flash('error'),
      csrfToken: req.csrfToken()
    });

  } catch (err) {

    console.error('[My Tickets] Fehler:', err);
    req.flash('error', '❌ Fehler beim Laden deiner Aufgaben.');
    return res.redirect('/tasks');
  }
};