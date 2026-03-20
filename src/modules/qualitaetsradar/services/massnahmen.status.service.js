const ticketsModel = require('@tasks-models/tickets.model');
const { massnahmen } = require('../models');
const { audit } = require('@utils/audit/audit.helper');

module.exports.updateMassnahmeStatus = async ({
  pgClient,
  mandant_id,
  tenantSlug,
  user,
  massnahmeId,
  newStatus,
  ticketData = null,
  originalUrl = '-'
}) => {

  if (!user?.id) {
    throw new Error('Nicht eingeloggt.');
  }

  // --------------------------------------------------
  // 1️⃣ Maßnahme laden
  // --------------------------------------------------
  const m = await massnahmen.getById(
    pgClient,
    massnahmeId,
    mandant_id
  );

  if (!m) {
    throw new Error('Maßnahme nicht gefunden.');
  }

  // --------------------------------------------------
  // 2️⃣ Ticket bestimmen
  // --------------------------------------------------
  let ticketId = m.ticket_id;

  if (!ticketId && ticketData?.id) {
    ticketId = ticketData.id;
  }

  if (!ticketId) {
    throw new Error('❌ Kein Ticket verfügbar für Status-Update.');
  }

  // --------------------------------------------------
  // 3️⃣ Ticket laden (für oldStatus!)
  // --------------------------------------------------
  const existingTicket =
    await ticketsModel.read.ticketByIdRead(pgClient, ticketId, mandant_id);

  if (!existingTicket) {
    throw new Error('❌ Ticket nicht gefunden.');
  }

  const oldStatus = existingTicket.status;

  // --------------------------------------------------
  // 4️⃣ Ticket Status ändern (CORRECT CALL)
  // --------------------------------------------------
  await ticketsModel.ticket.updateStatus(
    pgClient,
    mandant_id,
    ticketId,
    newStatus,
    user.id,
    oldStatus
  );

  // --------------------------------------------------
  // 5️⃣ Maßnahme spiegeln
  // --------------------------------------------------
  await massnahmen.updateStatus(
    pgClient,
    massnahmeId,
    newStatus,
    mandant_id,
    ticketData
  );

  // --------------------------------------------------
  // 6️⃣ Audit
  // --------------------------------------------------
  await audit(
    user.id,
    mandant_id,
    tenantSlug,
    'MASSNAHME_STATUS_UPDATE',
    `Ticket-Status geändert → ${newStatus}`,
    { massnahmeId },
    originalUrl
  );

  return true;
};