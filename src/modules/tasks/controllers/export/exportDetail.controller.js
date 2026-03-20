const { exportTicketDetail } =
  require('@tasks-services/export/ticket.export.service');

module.exports = async (req, res) => {
  try {
    const file = await exportTicketDetail({
      pgClient: req.pgClient,
      tenant_id: req.tenant_id,
      tenantSlug: req.tenantSlug,
      user: req.session.tenantUser,
      ticketId: req.params.id
    });

    return res.download(file);
  } catch (err) {
    return res.status(403).send(err.message);
  }
};
