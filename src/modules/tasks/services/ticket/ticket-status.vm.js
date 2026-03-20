// 📁 src/modules/tasks/services/ticket/ticket-status.vm.js

const labelHelper = require('@utils/label.helper');

/**
 * Baut das reine ViewModel für Status-Anzeige.
 * KEIN Flow.
 * KEINE Business-Regeln.
 * Allowed Transitions werden von außen übergeben.
 */
function buildTicketStatusVM(ticket, allowedTransitions = []) {
  const current = ticket.status;

  return {
    current,
    currentLabel: labelHelper.ticketStatusLabel(current)?.label || current,
    allowed: allowedTransitions.map(t => ({
      key: t.status,
      label:
        labelHelper.ticketStatusLabel(t.status)?.label || t.status,
      requiresComment: Boolean(t.requiresComment)
    })),
    hasActions: allowedTransitions.length > 0
  };
}

module.exports = {
  buildTicketStatusVM
};
