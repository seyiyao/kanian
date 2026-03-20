const model = require('@tasks-models/tickets.model');
const labelHelper = require('@utils/label.helper');

module.exports = async (req, res) => {
  try {
    const user = req.session.tenantUser;
    const tenantId = req.tenant_id;

    if (!user) {
      req.flash('error', 'Nicht eingeloggt.');
      return res.redirect('/auth/login');
    }

    // ⛔ Mitarbeiter dürfen kein Kanban sehen
    if (user.targetRole === 'employee') {
      req.flash(
        'error',
        'ℹ️ Das Kanban dient der Teamsteuerung und steht Mitarbeitenden nicht zur Verfügung.'
      );
      return res.redirect('/tasks/my');
    }

    /* =====================================================
       🔒 ENTERPRISE DATENLOGIK
       Nur:
       - Eigene Tickets (Self)
       - Team-Tickets der Teams des Users
       Kein Global-Zugriff
    ===================================================== */

    const teamTickets =
      await model.read.ticketListRead.findTicketsForUserTeams(
        req.pgClient,
        tenantId,
        user.id
      );

    const myTickets =
      await model.read.ticketListRead.findMyTickets(
        req.pgClient,
        tenantId,
        user.id
      );

    // Duplikate verhindern
    const ticketMap = new Map();
    [...teamTickets, ...myTickets].forEach(t => {
      ticketMap.set(t.id, t);
    });

    const tickets = Array.from(ticketMap.values());

    /* =====================================================
       📊 STATUSDEFINITION (FROZEN)
    ===================================================== */

    const statusKeys = [
      'open',
      'in_progress',
      'ready_for_review',
      'verified',
      'closed'
    ];

    const statuses = statusKeys.map(key => ({
      key,
      label: labelHelper.ticketStatusLabel(key).label
    }));

    /* =====================================================
       📦 Gruppierung
    ===================================================== */

    const ticketsByStatus = {};
    statusKeys.forEach(status => {
      ticketsByStatus[status] =
        tickets.filter(t => t.status === status);
    });

    res.render('pages/kanban/tasks-kanban', {
      title: '📋 Team-Kanban',
      layout: 'layout',
      user,
      statuses,
      ticketsByStatus,
      success: req.flash('success'),
      error: req.flash('error'),
      csrfToken: req.csrfToken(),
      taskLabel: labelHelper.taskLabel,
      ticketStatusLabel: labelHelper.ticketStatusLabel
    });

  } catch (err) {
    console.error('[Kanban Enterprise] Fehler:', err);
    req.flash('error', '❌ Fehler beim Laden des Kanban-Boards.');
    return res.redirect('/tasks');
  }
};