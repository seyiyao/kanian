const { v4: uuidv4 } = require('uuid');
const createUploader = require('@shared/middleware/fileUpload.middleware');
const { createTicketSchema } = require('../../validators/tickets.validator');
const { createTicket } = require('../../services/ticket/ticket.create.service');

module.exports = async (req, res) => {

  const { pgClient, tenant_id, tenantSlug } = req;

  const actingUser = req.session?.tenantUser;
  
  const user_id = actingUser?.id;

  if (!user_id) {
    req.flash('error', '⚠️ Sitzung abgelaufen.');
    return res.redirect('/auth/login');
  }

  // 🔒 Einheitliche ID-Quelle für Upload + DB
  const ticketId = uuidv4();
  req.uploadEntityId = ticketId;

  const uploadMw = createUploader('tickets', {
    field: 'attachments',
    multiple: true,
    maxCount: 5
  });

  try {

    // 🔥 Multer ausführen
    await new Promise((resolve, reject) =>
      uploadMw[0](req, res, err => err ? reject(err) : resolve())
    );

    await new Promise((resolve, reject) =>
      uploadMw[1](req, res, err => err ? reject(err) : resolve())
    );

    const validated = await createTicketSchema.validateAsync(req.body, {
      abortEarly: false
    });

    const uploadedFiles = (req.files || []).map(f => ({
      filename: f.filename,
      webPath: f.webPath,
      localPath: f.localPath,
      mimetype: f.mimetype,
      size: f.size
    }));

    const ticket = await createTicket({
      pgClient,
      tenant_id,
      tenantSlug,
      user_id,
      validated,
      uploadedFiles,
      originalUrl: req.originalUrl,
      ticketId
    });

    req.flash('success', `✅ Ticket #${ticket.ticket_nr} erstellt.`);
    return res.redirect(`/tasks/${ticket.id}`);

  } catch (err) {

    console.error('[CREATE TICKET ERROR]', err);

    req.flash('error', err.message);
    return res.redirect(req.get('Referrer') || '/tasks');
  }
};