const { isUUID } = require('@utils/type.utils');
const { ALLOWED_STATUS } = require('../../constants/ticket-status');
const { updateStatus } =
  require('../../services/ticket/ticket.status.service');

module.exports = async (req, res) => {

  console.log('[TICKET_STATUS_UPDATE]', {
    ticketId: req.params.id,
    userId: req.session?.user?.id,
    status: req.body?.status
  });

  const { pgClient, tenant_id, tenantSlug } = req;
  const user = req.session.tenantUser;
  const ticketId = req.params.id;
  const { status, comment } = req.body;

  try {

    if (!user) throw new Error('Nicht eingeloggt');
    if (!isUUID(ticketId)) throw new Error('Ungültige Ticket-ID');
    if (!ALLOWED_STATUS.includes(status)) {
      throw new Error('Ungültiger Status');
    }

    const updated = await updateStatus({
      pgClient,
      tenant_id,
      tenantSlug,
      user,
      ticketId,
      newStatus: status,
      comment,
      originalUrl: req.originalUrl
    });

    if (req.headers.accept?.includes('application/json') || req.xhr) {
      return res.json({
        ok: true,
        id: updated.id,
        status: updated.status
      });
    }

    req.flash('success', '✅ Status erfolgreich geändert.');
    return res.redirect(`/tasks/${ticketId}`);

  } catch (err) {

    console.error('[TICKET_STATUS_UPDATE_ERROR]', {
      message: err.message,
      ticketId
    });

    return res.status(400).json({ error: err.message });
  }
};