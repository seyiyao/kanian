const { isUUID } = require('@utils/type.utils');
const { takeTicket } =
  require('@tasks-services/ticket/ticket.assignment.service');

module.exports = async (req, res) => {
  const { pgClient, tenant_id, tenantSlug } = req;
  const actor = req.session.tenantUser;
  const ticketId = req.params.id;

  try {
    if (!isUUID(ticketId)) {
      throw new Error('Ungültige Ticket-ID.');
    }

    await takeTicket({
      pgClient,
      tenant_id,
      tenantSlug,
      actor,
      ticketId,
      originalUrl: req.originalUrl
    });

    req.flash('success', '🙋 Ticket erfolgreich übernommen.');
    res.redirect(`/tasks/${ticketId}`);

  } catch (err) {
    req.flash('error', `❌ ${err.message}`);
    res.redirect('back');
  }
};
