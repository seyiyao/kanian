const { isUUID } = require('@utils/type.utils');
const { can } = require('@utils/rbac/permissions.tasks');
const {
  assignToUser
} = require('@tasks-services/ticket/ticket.assignment.service');

module.exports = async (req, res) => {
  const { pgClient, tenant_id, tenantSlug } = req;
  const actor = req.session.tenantUser;
  const { id: ticketId } = req.params;
  const { user_id: newUserId, comment } = req.body;

  try {
    if (!isUUID(ticketId) || !isUUID(newUserId)) {
      throw new Error('Ungültige ID.');
    }

    const ticket = await require('@tasks-models/tickets.model')
      .getById(pgClient, ticketId, tenant_id);

    const isTeamLead = ticket.assignee_team_id
      ? await require('@tasks-models/tickets.model')
          .isTeamLead(pgClient, ticket.assignee_team_id, actor.id)
      : false;

    if (!can(actor, 'ticket.assign', { isTeamLead })) {
      return res.status(403).send('Forbidden');
    }

    await assignToUser({
      pgClient,
      tenant_id,
      tenantSlug,
      actor,
      ticketId,
      newUserId,
      comment,
      originalUrl: req.originalUrl
    });

    req.flash('success', '🔄 Ticket erfolgreich neu zugewiesen.');
    res.redirect(`/tasks/${ticketId}`);
  } catch (err) {
    req.flash('error', `❌ ${err.message}`);
    res.redirect('back');
  }
};
