const {
    getAllowedTransitions
  } = require('../../services/ticket/ticket.transitions.service');
  const { isUUID } = require('@utils/type.utils');
  
  module.exports = async (req, res) => {
    try {
      const { pgClient, tenant_id } = req;
      const user = req.session.tenantUser;
      const ticketId = req.params.id;
  
      if (!user) throw new Error('Nicht eingeloggt');
      if (!isUUID(ticketId)) throw new Error('Ungültige Ticket-ID');
  
      const transitions = await getAllowedTransitions({
        pgClient,
        tenant_id,
        ticketId,
        user
      });
  
      return res.json({ ok: true, transitions });
    } catch (err) {
      return res.status(400).json({ error: err.message });
    }
  };
  