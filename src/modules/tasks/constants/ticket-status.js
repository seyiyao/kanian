// 📁 src/modules/tasks/constants/ticket-status.js

const TICKET_STATUS = Object.freeze({
  OPEN: 'open',
  IN_PROGRESS: 'in_progress',
  READY_FOR_REVIEW: 'ready_for_review',
  VERIFIED: 'verified',       // 🔒 FINAL bei Team Tasks
  CLOSED: 'closed',           // 🔒 Nur Self Tasks
  CANCELLED: 'cancelled',
  ARCHIVED: 'archived'
});

// Status die im normalen operativen Flow erlaubt sind
// (Flow-Definition entscheidet final – nicht diese Liste)
const ALLOWED_STATUS = Object.freeze([
  TICKET_STATUS.OPEN,
  TICKET_STATUS.IN_PROGRESS,
  TICKET_STATUS.READY_FOR_REVIEW,
  TICKET_STATUS.VERIFIED,
  TICKET_STATUS.CLOSED
]);

// 🔐 Enterprise-Whitelist für Query-Validation
const VALID_STATUSES = Object.freeze([
  TICKET_STATUS.OPEN,
  TICKET_STATUS.IN_PROGRESS,
  TICKET_STATUS.READY_FOR_REVIEW,
  TICKET_STATUS.VERIFIED,
  TICKET_STATUS.CLOSED,
  TICKET_STATUS.CANCELLED,
  TICKET_STATUS.ARCHIVED,
  'overdue'
]);

module.exports = {
  TICKET_STATUS,
  ALLOWED_STATUS,
  VALID_STATUSES
};
