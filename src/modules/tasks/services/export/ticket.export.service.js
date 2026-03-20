const model = require('../../models/tickets.model');
const exportService = require('@tenant/services/exportService');
const { can } = require('@utils/rbac/permissions.tasks');

exports.exportTicketDetail = async ({
  pgClient,
  tenant_id,
  tenantSlug,
  user,
  ticketId
}) => {

  if (!can(user, 'ticket.export')) {
    throw new Error('Keine Berechtigung für Export.');
  }

  // 🔥 SINGLE SOURCE → ticketDetailRead verwenden
  const ticket =
    await model.read.ticketDetailRead.getDetail(
      pgClient,
      ticketId,
      tenant_id
    );

  if (!ticket) {
    throw new Error('Ticket nicht gefunden');
  }

  return exportService.exportDetailToPdf(
    ticket,
    `ticket-${ticket.ticket_nr || ticket.id}.pdf`,
    `Ticket #${ticket.ticket_nr || ticket.id}`,
    tenantSlug
  );
};
