const { isUUID } = require('@utils/type.utils');
const { assignToTeam } =
  require('@tasks-services/ticket/ticket.assignment.service');

module.exports = async (req, res) => {
  const { pgClient, tenant_id, tenantSlug } = req;
  const actor = req.session.tenantUser;
  const { id: ticketId } = req.params;
  const { teamId } = req.body;

  try {
    const cleanTeamId = String(teamId || '').trim();

    if (!isUUID(ticketId) || !isUUID(cleanTeamId)) {
      throw new Error('Ungültige ID.');
    }

    await assignToTeam({
      pgClient,
      tenant_id,
      tenantSlug,
      actor,
      ticketId,
      teamId: cleanTeamId,
      originalUrl: req.originalUrl
    });

    req.flash('success', '📌 Ticket erfolgreich dem Team zugewiesen.');
    res.redirect(`/tasks/${ticketId}`);

  } catch (err) {
    req.flash('error', `❌ ${err.message}`);
    res.redirect('back');
  }
};
