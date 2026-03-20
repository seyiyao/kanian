function can(user, action, ctx = {}) {

  if (!user) return false;

  const {
    isCreator = false,
    isAssignee = false,
    isTeamLead = false,
    isSelfTask = false
  } = ctx;

  switch (action) {

    /* ======================================================
       STATUS ÄNDERN
       ====================================================== */
    case 'ticket.update_status':
      return isCreator || isAssignee || isTeamLead;

    /* ======================================================
       ZUWEISEN
       ====================================================== */
    case 'ticket.assign':
      return isTeamLead;

    /* ======================================================
       ÜBERNEHMEN
       ====================================================== */
    case 'ticket.take':
      return !isSelfTask;

    /* ======================================================
       KOMMENTIEREN
       ====================================================== */
    case 'ticket.comment':
      return isCreator || isAssignee || isTeamLead;

    /* ======================================================
       EXPORT (Domain-Logik, NICHT RBAC)
       ====================================================== */
    case 'ticket.export':
      return true;

    /* ======================================================
       ARCHIV ANZEIGEN
       ====================================================== */
    case 'view_archive':
      return true;

    /* ======================================================
       FILE DOWNLOAD
       ====================================================== */
    case 'files.download':
      return true;

    default:
      return false;
  }

}

module.exports = { can };