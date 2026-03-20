// 📁 src/utils/audit/audit.actions.js
// 🔐 Audit-Action-Definition (nur aktive Module: Tasks & Begehungen)
// - Verwendet ausschließlich EventType (Single Source of Truth)

const { EventType } = require('@shared/logging/event-types');

const ACTIONS = {

  // ─────────────────────────────────────
  // ✅ CHECKLIST (Begehungen)
  // ─────────────────────────────────────
  CHECKLIST_START: { key: 'CHECKLIST_START', category: EventType.STATUS_CHANGE },
  CHECKLIST_RENDER: { key: 'CHECKLIST_RENDER', category: EventType.VIEW },
  CHECKLIST_SUBMIT: { key: 'CHECKLIST_SUBMIT', category: EventType.STATUS_CHANGE },
  CHECKLIST_DASHBOARD: { key: 'CHECKLIST_DASHBOARD', category: EventType.VIEW },
  CHECKLIST_DETAIL: { key: 'CHECKLIST_DETAIL', category: EventType.VIEW },

  // ─────────────────────────────────────
  // ✅ MASSNAHME (Lifecycle)
  // ─────────────────────────────────────
  MASSNAHME_VORSCHLAG: { key: 'MASSNAHME_VORSCHLAG', category: EventType.CREATE },
  MASSNAHME_BESTAETIGT: { key: 'MASSNAHME_BESTAETIGT', category: EventType.STATUS_CHANGE },
  MASSNAHME_VERWORFEN: { key: 'MASSNAHME_VERWORFEN', category: EventType.STATUS_CHANGE },
  MASSNAHME_FREIGEGEBEN: { key: 'MASSNAHME_FREIGEGEBEN', category: EventType.APPROVAL },
  MASSNAHME_ERLEDIGT: { key: 'MASSNAHME_ERLEDIGT', category: EventType.STATUS_CHANGE },
  MASSNAHME_DETAIL: { key: 'MASSNAHME_DETAIL', category: EventType.VIEW },
  MASSNAHME_LINK_TICKET: { key: 'MASSNAHME_LINK_TICKET', category: EventType.LINK },

  // ─────────────────────────────────────
  // ✅ CASE / REVIEW-FLOW
  // ─────────────────────────────────────
  CASE_CREATE: { key: 'CASE_CREATE', category: EventType.CREATE },
  CASE_UPDATE: { key: 'CASE_UPDATE', category: EventType.UPDATE },
  CASE_CLOSE: { key: 'CASE_CLOSE', category: EventType.STATUS_CHANGE },
  CASE_DELETE: { key: 'CASE_DELETE', category: EventType.DELETE },
  CASE_FORWARD: { key: 'CASE_FORWARD', category: EventType.ASSIGNMENT },
  CASE_ADD_ACTION: { key: 'CASE_ADD_ACTION', category: EventType.UPDATE },
  
  CASE_REVIEW_REQUESTED: { 
    key: 'CASE_REVIEW_REQUESTED', 
    category: EventType.APPROVAL 
  },
  
  CASE_REVIEW_APPROVED: { key: 'CASE_REVIEW_APPROVED', category: EventType.APPROVAL },
  CASE_REVIEW_REJECTED: { key: 'CASE_REVIEW_REJECTED', category: EventType.APPROVAL },
  CASE_REVIEW_FOLLOWUP: { key: 'CASE_REVIEW_FOLLOWUP', category: EventType.APPROVAL },

  // ─────────────────────────────────────
  // ✅ TICKETS (Tasks-Modul)
  // ─────────────────────────────────────
  TICKET_CREATE: { key: 'TICKET_CREATE', category: EventType.CREATE },
  TICKET_UPDATE: { key: 'TICKET_UPDATE', category: EventType.UPDATE },
  TICKET_DELETE: { key: 'TICKET_DELETE', category: EventType.DELETE },
  TICKET_STATUS_CHANGE: { key: 'TICKET_STATUS_CHANGE', category: EventType.STATUS_CHANGE },
  TICKET_ASSIGN: { key: 'TICKET_ASSIGN', category: EventType.ASSIGNMENT },
  TICKET_SYNC: { key: 'TICKET_SYNC', category: EventType.SYSTEM_ERROR },

  TICKET_RETURNED_TO_TEAM: { 
    key: 'TICKET_RETURNED_TO_TEAM', 
    category: EventType.TICKET_RETURNED_TO_TEAM 
  },

  TICKET_STATUS_CHANGED: { 
    key: 'TICKET_STATUS_CHANGED', 
    category: EventType.TICKET_STATUS_CHANGED 
  },

  TICKET_ASSIGNED: { 
    key: 'TICKET_ASSIGNED', 
    category: EventType.TICKET_ASSIGNED 
  }
};

module.exports = ACTIONS;