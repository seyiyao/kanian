/**
 * =========================================================
 * 🚦 ENTERPRISE FLOW DEFINITION (KANIAN 1.0 – FROZEN)
 * =========================================================
 *
 * 🟢 Self Task:
 *   open → in_progress → closed
 *
 * 🔵 Team Task:
 *   open
 *   → in_progress
 *   → ready_for_review
 *   → verified (FINAL)
 *
 * Optional:
 *   ready_for_review → in_progress (Rückgabe)
 *
 * verified = ENDZUSTAND bei Team Tasks
 * Kein zusätzliches "closed"
 * Deterministisch
 */

/**
 * =========================================================
 * 🔢 WORKFLOW VERSION (FROZEN)
 * =========================================================
 */
exports.WORKFLOW_VERSION = 'KANIAN_TASK_FLOW_1.0';

/**
 * =========================================================
 * 🔁 ERLAUBTE STATUSÜBERGÄNGE
 * =========================================================
 */


const FINAL_STATUSES = ['verified', 'closed', 'archived'];
exports.getAllowedTransitions = ({ isSelfTask }) => {

  if (isSelfTask) {
    return {
      open: ['in_progress'],
      in_progress: ['closed'],
      closed: [],
      archived: []
    };
  }

  return {
    open: ['in_progress'],
    in_progress: ['ready_for_review'],
    ready_for_review: ['verified', 'in_progress'],
    verified: [],
    archived: []
  };
};


/**
 * =========================================================
 * 🔍 TRANSITION VALIDIERUNG
 * =========================================================
 */
exports.validateTransition = ({ oldStatus, newStatus, isSelfTask }) => {

  if (['verified', 'closed', 'archived'].includes(oldStatus)) {
    throw new Error('Status ist final und kann nicht geändert werden.');
  }

  const FLOW = exports.getAllowedTransitions({ isSelfTask });

  if (!FLOW[oldStatus]?.includes(newStatus)) {
    throw new Error(`Ungültiger Statuswechsel: ${oldStatus} → ${newStatus}`);
  }
};


/**
 * =========================================================
 * 👥 ROLLENREGELN (4-Augen-Prinzip)
 * =========================================================
 */
exports.validateRoleRules = ({
  oldStatus,
  newStatus,
  isCreator,
  isAssignee,
  isSelfTask
}) => {

  // =========================================================
  // 🔒 SELF TASK → freie Verantwortung
  // =========================================================
  if (isSelfTask) {
    return;
  }

  // =========================================================
  // 🔵 TEAM TICKET REGELN
  // =========================================================

  // ---------------------------------------------------------
  // 1️⃣ open → in_progress
  // Nur Assignee darf starten
  // ---------------------------------------------------------
  if (oldStatus === 'open' && newStatus === 'in_progress') {
    if (!isAssignee) {
      throw new Error('Nur der Bearbeiter darf die Arbeit starten.');
    }
  }

  // ---------------------------------------------------------
  // 2️⃣ in_progress → ready_for_review
  // Nur Assignee darf freigeben
  // ---------------------------------------------------------
  if (oldStatus === 'in_progress' && newStatus === 'ready_for_review') {
    if (!isAssignee) {
      throw new Error('Nur der Bearbeiter darf zur Prüfung freigeben.');
    }
  }

  // ---------------------------------------------------------
  // 3️⃣ ready_for_review → verified
  // Nur Creator darf verifizieren (4-Augen-Prinzip)
  // ---------------------------------------------------------
  if (oldStatus === 'ready_for_review' && newStatus === 'verified') {
    if (!isCreator) {
      throw new Error('Nur der Ersteller darf verifizieren.');
    }
  }

  // ---------------------------------------------------------
  // 4️⃣ ready_for_review → in_progress
  // Nur Creator darf zurückgeben
  // ---------------------------------------------------------
  if (oldStatus === 'ready_for_review' && newStatus === 'in_progress') {
    if (!isCreator) {
      throw new Error('Nur der Ersteller darf zurückgeben.');
    }
  }

  // ---------------------------------------------------------
  // 5️⃣ Creator darf KEINE operative Arbeit starten
  // (Sicherheitsnetz)
  // ---------------------------------------------------------
  if (!isAssignee && newStatus === 'in_progress') {
    throw new Error('Nur der zugewiesene Bearbeiter darf operative Status setzen.');
  }
};

/**
 * =========================================================
 * 💬 KOMMENTARPFLICHT
 * =========================================================
 */
exports.requiresComment = ({ oldStatus, newStatus }) => {

  if (oldStatus === 'ready_for_review' && newStatus === 'in_progress') {
    return 'Bitte gib einen Kommentar zur Rückgabe an.';
  }

  return null;
};
