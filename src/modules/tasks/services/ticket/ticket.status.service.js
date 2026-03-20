const model = require('@tasks-models/tickets.model');
const { audit } = require('@utils/audit/audit.helper');
const {
  validateTransition,
  validateRoleRules,
  requiresComment,
  WORKFLOW_VERSION
} = require('./ticket.flow.rules');
const socketService = require('@tenant/services/socket.service');
const { can } = require('@utils/rbac/permissions.tasks');
const ROLE_MATRIX =
  require('../../constants/roles.matrix.v1');
const { EventType } = require('@shared/logging/event-types');
const ACTIONS = require('@utils/audit/audit.actions');

module.exports.updateStatus = async ({
  pgClient,
  tenant_id,
  tenantSlug,
  user,
  ticketId,
  newStatus,
  comment,
  originalUrl
}) => {

  if (!user?.id) {
    throw new Error('Nicht eingeloggt.');
  }

  const user_id = user.id;

  const ticket = await model.read.ticketByIdRead.getById(
    pgClient,
    ticketId,
    tenant_id
  );

  if (!ticket) {
    throw new Error('Ticket nicht gefunden.');
  }

  const oldStatus = ticket.status;

  if (newStatus === 'archived') {
    throw new Error('Archivierung erfolgt automatisch durch das System.');
  }

  if (oldStatus === newStatus) {
    return ticket;
  }

  const isCreator = ticket.created_by === user_id;
  const isAssignee = ticket.assignee_id === user_id;
  const isTeamLead = ticket.assignee_team_id
    ? await model.ticket.isTeamLead(
        pgClient,
        ticket.assignee_team_id,
        user_id
      )
    : false;
  
  if (!can(user, 'ticket.update_status', {
    isCreator,
    isAssignee,
    isTeamLead
  })) {
    throw new Error('Keine Berechtigung für diese Statusänderung.');
  }
  // =========================================================
  // 🔒 ENTERPRISE SELF-TASK DEFINITION (STRUCTURAL ONLY)
  // =========================================================
  // SelfTask = kein Team zugewiesen
  const isSelfTask = !ticket.assignee_team_id;

  // 🔒 Flow prüfen
  validateTransition({
    oldStatus,
    newStatus,
    isSelfTask
  });

  validateRoleRules({
    oldStatus,
    newStatus,
    isCreator,
    isAssignee,
    isSelfTask
  });

  const commentError = requiresComment({
    oldStatus,
    newStatus
  });

  if (commentError && !comment?.trim()) {
    throw new Error(commentError);
  }

  await pgClient.query('BEGIN');

  try {

    if (comment?.trim()) {
      await model.addComment(pgClient, {
        tenant_id,
        ticket_id: ticketId,
        user_id,
        comment: comment.trim(),
        attachments: []
      });
    }

    const updated = await model.ticket.updateStatus(
      pgClient,
      tenant_id,
      ticketId,
      newStatus,
      user_id,
      oldStatus
    );

    if (!updated) {
      throw new Error('Ticket wurde zwischenzeitlich geändert.');
    }

    await model.logHistory(pgClient, {
      tenant_id,
      ticket_id: ticketId,
      user_id,
      field: 'status',
      old_value: oldStatus,
      new_value: newStatus
    });

    await audit(
      user,
      tenant_id,
      tenantSlug,
      ACTIONS.TICKET_STATUS_CHANGED.key,
      `Status geändert: ${oldStatus} → ${newStatus}`,
      {
        event_type: EventType.TICKET_STATUS_CHANGED,
        entity: 'ticket',
        metadata: {
          ticket_id: ticketId,
          ticket_nr: ticket.ticket_nr,
          old_status: oldStatus,
          new_status: newStatus,
          workflow_version: WORKFLOW_VERSION,
          role_matrix_version: ROLE_MATRIX.version
        }
      },
      originalUrl,
      'Tasks'
    );

    await pgClient.query('COMMIT');

    socketService.emitToTenant(
      tenantSlug,
      'ticketStatusUpdated',
      {
        id: updated.id,
        status: updated.status,
        ticket_nr: updated.ticket_nr
      }
    );

    return updated;

  } catch (err) {
    await pgClient.query('ROLLBACK');
    throw err;
  }
};