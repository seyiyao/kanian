const { isUUID } = require('@utils/type.utils');
const { returnToTeam } =
  require('@tasks-services/ticket/ticket.assignment.service');

module.exports = async (req, res) => {
  const { pgClient, tenant_id, tenantSlug } = req;
  const actor = req.session.tenantUser;
  const ticketId = req.params.id;

  try {
    if (!isUUID(ticketId)) {
      throw new Error('Ungültige Ticket-ID.');
    }

    await returnToTeam({
      pgClient,
      tenant_id,
      tenantSlug,
      actor,
      ticketId,
      originalUrl: req.originalUrl
    });

    req.flash('success', '↩ Ticket erfolgreich ins Team zurückgegeben.');
    res.redirect(`/tasks/${ticketId}`);

  } catch (err) {
    req.flash('error', `❌ ${err.message}`);
    res.redirect('back');
  }
};