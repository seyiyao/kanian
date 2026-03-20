// 📁 src/modules/tasks/services/ticket/ticket.comment.service.js

const fs = require('fs');
const notificationService = require('@tenant/services/notification.service');
const { audit } = require('@utils/audit/audit.helper');
const { EventType } = require('@shared/logging/event-types');
const ACTIONS = require('@utils/audit/audit.actions');


module.exports.addComment = async ({
  pgClient,
  tenant_id,
  tenantSlug,
  ticket_id,
  user_id,
  validated,
  uploadedFiles = [],
  originalUrl
}) => {

  const model = require('../../models/tickets.model');

  const ticket =
    await model.read.ticketDetailRead.getDetail(
      pgClient,
      ticket_id,
      tenant_id
    );

  if (!ticket) {
    throw new Error('Ticket nicht gefunden');
  }

  if (ticket.status === 'archived') {
    throw new Error('Archivierte Tickets können nicht kommentiert werden.');
  }

  await pgClient.query('BEGIN');

  try {

    /* =========================================================
     * 1️⃣ Kommentar speichern
     * ========================================================= */
    const comment =
      await model.ticket.addComment(pgClient, {
        tenant_id,
        ticket_id,
        user_id,
        comment: validated.comment,
        attachments: []
      });

    if (!comment?.id) {
      throw new Error('Kommentar konnte nicht gespeichert werden');
    }

    /* =========================================================
     * 2️⃣ Uploads speichern
     * ========================================================= */
    for (const file of uploadedFiles) {

      await pgClient.query(
        `
        INSERT INTO uploads (
          module,
          entity_id,
          filename,
          path,
          web_path,
          file_mime,
          uploaded_by,
          tenant_id,
          tenant_slug
        )
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
        `,
        [
          'ticket_comments',
          comment.id,
          file.filename,
          file.localPath,
          file.webPath,
          file.mimetype,
          user_id,
          tenant_id,
          tenantSlug
        ]
      );
    }

    /* =========================================================
     * 3️⃣ Audit
     * ========================================================= */
    await audit(
      { id: user_id },
      tenant_id,
      tenantSlug,
      ACTIONS.TICKET_UPDATE.key,
      `Kommentar zu Ticket ${ticket.ticket_nr || ticket.id}`,
      {
        event_type: EventType.UPDATE,
        entity: 'ticket',
        metadata: {
          ticket_id: ticket.id,
          type: 'comment'
        }
      },
      originalUrl,
      'Tasks'
    );

    await pgClient.query('COMMIT');

    return comment;

  } catch (err) {

    await pgClient.query('ROLLBACK');

    /* =========================================================
     * 🔥 WICHTIG: Physische Files löschen bei Fehler
     * ========================================================= */
    for (const file of uploadedFiles) {
      try {
        if (file?.localPath && fs.existsSync(file.localPath)) {
          fs.unlinkSync(file.localPath);
        }
      } catch (cleanupErr) {
        console.error('[Upload-Cleanup] Fehler:', cleanupErr);
      }
    }

    throw err;
  }
};
