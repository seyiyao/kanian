// 🎫 Ticket erstellen inkl. Upload, Audit, Notification

const { v4: uuidv4 } = require('uuid');
const { isUUID } = require('@utils/type.utils');

const uploadService = require('@uploads/services/upload.service');
const notificationService = require('@tenant/services/notification.service');
const { audit } = require('@utils/audit/audit.helper');
const { EventType } = require('@shared/logging/event-types');
const ACTIONS = require('@utils/audit/audit.actions');
const { generiereTicketnummer } = require('@utils/ticketnummer.util');

module.exports.createTicket = async ({
  pgClient,
  tenant_id,
  tenantSlug,
  user_id,
  validated,
  uploadedFiles,
  originalUrl,
  ticketId
}) => {

  console.debug('[TICKET][CREATE][SERVICE] start', {
    tenant_id,
    tenantSlug,
    user_id,
    files: uploadedFiles?.length ?? 0
  });

  // 🔒 ID sauber übernehmen (Controller → Service)
  const id = ticketId || uuidv4();

  if (!isUUID(id)) {
    throw new Error('Ungültige Ticket-ID');
  }

  if (!isUUID(tenant_id)) {
    throw new Error('Ungültige tenant_id');
  }

  const ticket_nr = await generiereTicketnummer(pgClient);

  await pgClient.query('BEGIN');

  try {

    // --------------------------------------------------
    // 🔒 Dual-Core Source-Validierung
    // --------------------------------------------------

    if (validated.source_type) {

      const allowedSources = ['begehung'];

      if (!allowedSources.includes(validated.source_type)) {
        throw new Error('Ungültiger source_type');
      }

      if (!validated.source_id) {
        throw new Error('source_id fehlt');
      }

      if (validated.source_type === 'begehung') {
        const { rows } = await pgClient.query(
          `
          SELECT uuid
          FROM begehungen_massnahmen
          WHERE uuid = $1
            AND mandant_id = $2
          `,
          [validated.source_id, tenant_id]
        );

        if (rows.length === 0) {
          throw new Error('Ungültige Begehungs-Quelle');
        }
      }
    }

    // --------------------------------------------------
    // 💾 Persistenz
    // --------------------------------------------------

    const model = require('../../models/tickets.model');

    // ==========================================================
// 🔒 ENTERPRISE GOVERNANCE: Verantwortlichkeit erzwingen
// ==========================================================

// Regel:
// - Wenn weder User noch Team gesetzt → SelfTicket
// - SelfTicket = automatisch dem Ersteller zuweisen
// - Constraint tickets_selftask_integrity darf NIE verletzt werden

if (!validated.assignee_id && !validated.assignee_team_id) {
  validated.assignee_id = user_id;
}

// Sicherheitsnetz (sollte nie triggern)
if (!validated.assignee_id && !validated.assignee_team_id) {
  throw new Error('Ticket ohne Verantwortlichen ist nicht erlaubt.');
}

    const ticket = await model.ticket.create(pgClient, {
      id,
      tenant_id,
      tenant_slug: tenantSlug,
      ticket_nr,
      created_by: user_id,
      updated_by: user_id,
      ...validated,
      tags: validated.tags
        ? validated.tags.split(',').map(t => t.trim())
        : [],
      attachments: uploadedFiles
    });

    if (!ticket) {
      throw new Error('Ticket konnte nicht erstellt werden');
    }

    // --------------------------------------------------
    // 📎 Uploads speichern
    // --------------------------------------------------

    for (const f of uploadedFiles) {
      await uploadService.saveToDatabase(pgClient, {
        tenantSlug,
        tenantId: tenant_id,
        module: 'tickets',
        entityId: id,
        referenceNr: ticket.ticket_nr,
        filename: f.filename,
        path: f.localPath,
        webPath: f.webPath,
        uploadedBy: user_id,
        fileMime: f.mimetype
      });
    }

    // --------------------------------------------------
    // 🧾 Audit
    // --------------------------------------------------

    await audit(
      { id: user_id },
      tenant_id,
      tenantSlug,
      ACTIONS.TICKET_CREATE.key,
      `Ticket erstellt: ${validated.title}`,
      {
        event_type: ACTIONS.TICKET_CREATE.category,
        entity: 'ticket',
        entity_id: ticket.id,
        metadata: {
          ticket_nr: ticket.ticket_nr,
          title: ticket.title,
          urgency: ticket.urgency
        }
      },
      originalUrl,
      'Tasks'
    );

    await pgClient.query('COMMIT');

    // --------------------------------------------------
    // 🔔 Notification
    // --------------------------------------------------

    await notificationService.notifyAll(pgClient, tenantSlug, ticket, {
      title: `🎫 Neues Ticket #${ticket.ticket_nr}`,
      body: `Titel: ${ticket.title}\nDringlichkeit: ${ticket.urgency}`,
      icon: '🎟️'
    });

    console.info('[TICKET][CREATE][SERVICE] finished successfully');

    return ticket;

  } catch (err) {

    console.error('[TICKET][CREATE][SERVICE] ERROR', err);

    try {
      await pgClient.query('ROLLBACK');
    } catch (rbErr) {
      console.error('[TICKET][CREATE][SERVICE] ROLLBACK failed', rbErr);
    }

    throw err;
  }
};