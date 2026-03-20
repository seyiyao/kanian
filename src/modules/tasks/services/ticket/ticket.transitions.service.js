const model = require('@tasks-models/tickets.model');

const {
  getAllowedTransitions: getFlowMap,
  validateRoleRules,
  requiresComment
} = require('./ticket.flow.rules');

const { can } = require('@utils/rbac/permissions.tasks');

async function getAllowedTransitions({
  pgClient,
  tenant_id,
  ticketId,
  user
}) {

  const ticket =
    await model.read.ticketByIdRead.getById(
      pgClient,
      ticketId,
      tenant_id
    );

  if (!ticket) return [];

  const userId = user.id;
  const oldStatus = ticket.status;

  const isCreator = ticket.created_by === userId;
  const isAssignee = ticket.assignee_id === userId;
  const isTeamLead = ticket.assignee_team_id
    ? await model.ticket.isTeamLead(
        pgClient,
        ticket.assignee_team_id,
        userId
      )
    : false;

  // 🔐 Permission mit Context prüfen
  if (!can(user, 'ticket.update_status', {
    isCreator,
    isAssignee,
    isTeamLead
  })) {
    return [];
  }

  // Self Task = kein Team
  const isSelfTask = !ticket.assignee_team_id;

  const FLOW = getFlowMap({ isSelfTask });
  const possibleStatuses = FLOW[oldStatus] || [];

  const transitions = [];

  for (const newStatus of possibleStatuses) {

    try {

      validateRoleRules({
        oldStatus,
        newStatus,
        isCreator,
        isAssignee,
        isSelfTask
      });

      const commentMessage = requiresComment({
        oldStatus,
        newStatus
      });

      transitions.push({
        status: newStatus,
        requiresComment: Boolean(commentMessage),
        commentHint: commentMessage || null
      });

    } catch {
      // Rolle nicht erlaubt → nicht anzeigen
    }
  }

  return transitions;
}

module.exports = {
  getAllowedTransitions
};