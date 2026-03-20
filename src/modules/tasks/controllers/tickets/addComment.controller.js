// 📁 src/modules/tasks/controllers/tickets/addComment.controller.js

const { createCommentSchema } = require('../../validators/tickets.validator');
const { addComment } = require('../../services/ticket/ticket.comment.service');

module.exports = async (req, res) => {

  const { pgClient, tenant_id, tenantSlug } = req;
  const actingUser = req.session?.user || req.tenantUser;
  const user_id = actingUser?.id;

  if (!user_id) {
    req.flash('error', '⚠️ Sitzung abgelaufen.');
    return res.redirect('/auth/login');
  }

  const ticket_id = req.params.id;

  try {

    req.body.ticket_id = ticket_id;

    const validated = await createCommentSchema.validateAsync(req.body, {
      abortEarly: false
    });

    /* =========================================================
     * Upload-Dateien aus Middleware
     * ========================================================= */
    const uploadedFiles = (req.files || []).map(f => ({
      filename: f.filename,
      webPath: f.webPath,
      localPath: f.localPath,
      mimetype: f.mimetype
    }));

    await addComment({
      pgClient,
      tenant_id,
      tenantSlug,
      ticket_id,
      user_id,
      validated,
      uploadedFiles,
      originalUrl: req.originalUrl
    });

    req.flash('success', '💬 Kommentar hinzugefügt.');
    return res.redirect(`/tasks/${ticket_id}`);

  } catch (err) {

    console.error('[AddComment]', err);

    req.flash('error', `❌ ${err.message}`);
    return res.redirect(`/tasks/${ticket_id}`);
  }
};
