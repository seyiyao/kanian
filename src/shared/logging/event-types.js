// 📁 src/shared/logging/event-types.js
// 🔐 Standardisierte Event-Typen für Audit-Logs
// - Erzwingen struktureller Konsistenz
// - Grundlage für Reporting & Governance
// - Entspricht Audit-Policy (Status, Assignment, Approval, Link, Delete)

const EventType = Object.freeze({

    // ─────────────────────────────────────
    // 🔐 System & Auth
    // ─────────────────────────────────────
    LOGIN: 'LOGIN',
    LOGOUT: 'LOGOUT',
    PASSWORD_RESET: 'PASSWORD_RESET',
    SYSTEM_ERROR: 'SYSTEM_ERROR',
    SECURITY_ALERT: 'SECURITY_ALERT',
  
    // ─────────────────────────────────────
    // 🧩 Fachliche Strukturtypen
    // ─────────────────────────────────────
    CREATE: 'CREATE',
    UPDATE: 'UPDATE',
    DELETE: 'DELETE',
    SOFT_DELETE: 'SOFT_DELETE',
  
    STATUS_CHANGE: 'STATUS_CHANGE',
    ASSIGNMENT: 'ASSIGNMENT',
    APPROVAL: 'APPROVAL',
  
    LINK: 'LINK',
    UNLINK: 'UNLINK',
  
    VIEW: 'VIEW',
  
    DATA_EXPORT: 'DATA_EXPORT',
    DATA_IMPORT: 'DATA_IMPORT',
  
    // ─────────────────────────────────────
    // 🔐 Governance-Härtung (Tasks)
    // ─────────────────────────────────────
    TICKET_RETURNED_TO_TEAM: 'TICKET_RETURNED_TO_TEAM',
    TICKET_STATUS_CHANGED: 'TICKET_STATUS_CHANGED',
    TICKET_ASSIGNED: 'TICKET_ASSIGNED'
  });
  
  module.exports = { EventType };
  