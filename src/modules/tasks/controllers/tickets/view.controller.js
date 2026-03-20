// 📁 src/modules/tasks/controllers/tickets/view.controller.js

const model = require('@tasks-models/tickets.model');
const User = require('@tenant/models/user-admin.model');
const labelHelper = require('@utils/label.helper');
const { getNextAction } = require('@utils/task-flow');
const { can } = require('@utils/rbac/permissions.tasks');
const {
  getAllowedTransitions
} = require('../../services/ticket/ticket.transitions.service');
const {
  buildTicketStatusVM
} = require('../../services/ticket/ticket-status.vm');
const { mapTicketStatus } = require('@utils/translate.util');

module.exports = async (req, res) => {
  try {
    const { pgClient, tenant_id } = req;
    const user = req.session.tenantUser;

    let ticket =
      await model.read.ticketDetailRead.getDetail(
        pgClient,
        req.params.id,
        tenant_id
      );

    // 🔐 QMB-READ-BYPASS (bleibt exakt gleich)
    if (!ticket && user?.begehungen?.role === 'qmb') {
      ticket =
        await model.read.ticketDetailRead.getDetail(
          pgClient,
          req.params.id,
          tenant_id
        );
    }

    if (!ticket) {
      req.flash('error', '⚠️ Ticket nicht gefunden.');
      return res.redirect('/tasks');
    }

    const rawHistory =
    await model.ticket.getTaskHistory(
      pgClient,
      tenant_id,
      ticket.id
    );
  
  // 🔐 Nur systemrelevante Statuswechsel anzeigen
  const history = rawHistory.filter(
    h => h.field === 'status'
  );
  

    const isTeamMember = ticket.assignee_team_id
      ? await model.ticket.isUserInTeam(
          pgClient,
          ticket.assignee_team_id,
          user.id
        )
      : false;

    const isTeamLead = ticket.assignee_team_id
      ? await model.ticket.isTeamLead(
          pgClient,
          ticket.assignee_team_id,
          user.id
        )
      : false;

    const teamMembers = ticket.assignee_team_id
      ? await User.getByTeam(pgClient, ticket.assignee_team_id)
      : [];

// ==========================================================
// 🔐 SelfTask-Definition (muss 1:1 identisch mit Service sein)
// ==========================================================

// SelfTask = kein Team zugewiesen
const isSelfTask = !ticket.assignee_team_id;

// 🔎 UI-Differenzierung: echtes SelfTicket
// (kein Team, keine externe Quelle, User ist Ersteller & Bearbeiter)
const isRealSelfTicket =
  isSelfTask &&
  !ticket.source_type &&
  ticket.created_by === user.id &&
  ticket.assignee_id === user.id;

    // 🔐 Permission-Kontext
    const permissionContext = {
      isAssignee: ticket.assignee_id === user.id,
      isTeamLead,
      isSelfTask
    };

    const permissions = {
      updateStatus: can(user, 'ticket.update_status', permissionContext),
      assign: can(user, 'ticket.assign', permissionContext),
      override: can(user, 'ticket.override', permissionContext),
      export: can(user, 'ticket.export', permissionContext)
    };

    const nextAction = isSelfTask
      ? (
          ticket.status === 'open'
            ? { label: 'Starte die Aufgabe.' }
            : ticket.status === 'in_progress'
            ? { label: 'Schließe die Aufgabe ab.' }
            : null
        )
      : getNextAction(ticket.status, user.targetRole);

      // 🔄 Erlaubte Status-Transitions laden (zentraler Flow)
const allowedTransitions = await getAllowedTransitions({
  pgClient,
  tenant_id,
  ticketId: ticket.id,
  user
});

const ticketStatusVM = buildTicketStatusVM(
  ticket,
  allowedTransitions
);

res.render('pages/detail/tasks-detail', {
  title: `🎫 Ticket #${ticket.ticket_nr}`,
  layout: 'layout',
  user,
  ticket,
  comments: ticket.comments || [],
  history,
  mapTicketStatus,
  teamMembers,
  nextAction,
  permissions,
  ticketStatusVM,
  isSelfTask,
  isRealSelfTicket,
  
  success: req.flash('success'),
  error: req.flash('error'),
  csrfToken: req.csrfToken(),
  taskLabel: labelHelper.taskLabel,
  ticketStatusLabel: labelHelper.ticketStatusLabel
});


  } catch (err) {
    console.error('[Ticket View] Fehler:', err);
    req.flash('error', '❌ Fehler beim Laden des Tickets.');
    return res.redirect('/tasks');
  }
};
