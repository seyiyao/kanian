'use strict';

const model = require('@tasks-models/tickets.model');
const labelHelper = require('@utils/label.helper');
const {
  hasSeenTasksIntro,
  markTasksIntroSeen
} = require('@utils/user-intro.util');
const { getTaskScope } = require('@utils/scope/access.scope.util');

module.exports = async function listTeamController(req, res) {
  try {
    const user = req.session.tenantUser;
    const tenantId = req.tenant_id;

    if (!user) {
      return res.redirect('/auth/login');
    }

    const scope = getTaskScope(user);

/* =====================================================
   🔒 ACCESS CONTROL
   ===================================================== */

   const isExpert = user.targetRole === 'expert';

   if (
     scope.type !== 'teams' &&
     scope.type !== 'tenant' &&
     !isExpert
   ) {
     req.flash('error', '❌ Zugriff auf Team-Ansicht nicht erlaubt.');
     return res.redirect('/tasks/my');
   }

    /* =====================================================
       🔎 Prüfen, ob User Teams hat
    ===================================================== */

    const { rows: userTeams } = await req.pgClient.query(
      `
      SELECT team_id
      FROM user_teams
      WHERE user_id = $1
      `,
      [user.id]
    );

    /* =====================================================
       🚫 Kein Team → Empty-State
    ===================================================== */

    if (!userTeams.length) {
      return res.render('pages/lists/tasks-team', {
        title: '👥 Team-Aufgaben',
        layout: 'layout',
        context: 'tasks',
        currentPath: '/tasks/team',
        user,
        scope,
        tickets: [],
        noTeam: true,
        success: req.flash('success'),
        error: req.flash('error'),
        csrfToken: req.csrfToken(),
        taskLabel: labelHelper.taskLabel,
        ticketStatusLabel: labelHelper.ticketStatusLabel
      });
    }

    /* =====================================================
       📋 Team-Tickets laden
    ===================================================== */

    const tickets =
      await model.read.ticketListRead.findTicketsForUserTeams(
        req.pgClient,
        tenantId,
        user.id
      );

    /* =====================================================
       🧭 Intro Handling
    ===================================================== */

    let showTasksIntro = false;
    const hasSeen = await hasSeenTasksIntro(req.pgClient, user.id);

    if (!hasSeen) {
      showTasksIntro = true;
      await markTasksIntroSeen(req.pgClient, user.id);
    }

    /* =====================================================
       🖥 Render
    ===================================================== */

    return res.render('pages/lists/tasks-team', {
      title: '👥 Team-Aufgaben',
      layout: 'layout',
      context: 'tasks',
      currentPath: '/tasks/team',
      user,
      scope,
      tickets,
      noTeam: false,
      showTasksIntro,
      success: req.flash('success'),
      error: req.flash('error'),
      csrfToken: req.csrfToken(),
      taskLabel: labelHelper.taskLabel,
      ticketStatusLabel: labelHelper.ticketStatusLabel
    });

  } catch (err) {
    console.error('[listTeamController] ❌', err);
    req.flash('error', '❌ Fehler beim Laden der Team-Aufgaben.');
    return res.redirect('/tasks');
  }
};