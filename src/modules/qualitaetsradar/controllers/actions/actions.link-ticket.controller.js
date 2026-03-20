// 📁 src/modules/qualitaetsradar/controllers/actions/actions.link-ticket.controller.js

const { massnahmen } = require('../../models');
const ticketsModel = require('@tasks-models/tickets.model');

const { audit } = require('@utils/audit/audit.helper');
const AUDIT = require('@utils/audit/audit.actions');

const {
  flashErrorAndRedirect,
  flashWarningAndRedirect
} = require('@utils/flash');

const { assertFachbereichAccess } = require('@utils/rbac/fachbereich.guard');
const { updateMassnahmeStatus } =
  require('../../services/massnahmen.status.service');

exports.linkToTicket = async (req, res) => {
  try {
    const user = req.session.tenantUser;
    const { massnahme_id, ticket_id } = req.body;

    if (
      !user?.permissions?.includes('begehungen.tickets.link') ||
      !user?.permissions?.includes('tickets.update_status')
    ) {
      return flashErrorAndRedirect(
        req, res,
        '❌ Keine Berechtigung.',
        'back'
      );
    }

    const ticket = await ticketsModel.getById(
      req.pgClient,
      ticket_id,
      req.mandant_id
    );
        if (!ticket) {
      return flashErrorAndRedirect(req, res, '❌ Ticket nicht gefunden.', 'back');
    }

    if (ticket.status === 'closed') {
      return flashWarningAndRedirect(
        req, res,
        '⚠️ Ticket ist bereits abgeschlossen.',
        'back'
      );
    }

    const fbRes = await req.pgClient.query(`
      SELECT pb.uuid AS pruefbereich_id
      FROM begehungen_massnahmen m
      JOIN begehungen_sessions s ON s.uuid = m.session_id
      JOIN begehungen_fragen f ON f.uuid = m.frage_id
      JOIN begehungen_pruefbereiche pb ON pb.uuid = f.pruefbereich_id
      WHERE m.uuid = $1
    `, [massnahme_id]);

    assertFachbereichAccess(
      req.tenantUser,
      fbRes.rows[0]?.pruefbereich_id
    );

    await updateMassnahmeStatus({
      pgClient: req.pgClient,
      mandant_id: req.mandant_id,
      tenantSlug: req.tenantSlug,
      user: req.session.tenantUser,
      massnahmeId: massnahme_id,
      newStatus: 'offen',
      ticketData: {
        id: ticket.id,
        ticket_nr: ticket.ticket_nr
      },
      originalUrl: req.originalUrl
    });
    
    

    await audit(
  req.session.tenantUser.id,
      req.mandant_id,
      req.tenantSlug,
      AUDIT.MASSNAHME_LINK_TICKET,
      `Maßnahme ${massnahme_id} mit Ticket ${ticket.ticket_nr} verknüpft`,
      { massnahmeId: massnahme_id, ticketId: ticket.id },
      req.originalUrl
    );

    req.flash('success', '🔗 Maßnahme mit Ticket verknüpft.');
    res.redirect(`/qualitaetsradar/massnahmen/${massnahme_id}`);
  } catch (err) {
    console.error('[actions.link-ticket] ❌', err);
    return flashErrorAndRedirect(
      req, res,
      '❌ Fehler beim Verknüpfen.',
      'back'
    );
  }
};
