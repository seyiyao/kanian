'use strict';

const { resolveQMB } =
  require('@tasks-services/ticket/ticket.auto-assign.service');

const notificationService =
  require('@tenant/services/notification.service');

/**
 * 🚨 Problem zu Frage melden → Governance Issue + Notification
 */
module.exports = async (req, res) => {

  try {

    const user = req.tenantUser;

    if (!user) {
      req.flash('error', 'Nicht eingeloggt.');
      return res.redirect(req.get('Referrer') || '/');
    }

    const tenant_id = user.tenant_id;
    const tenant_slug = user.tenant_slug;

    const { uuid } = req.params;
    const { message } = req.body;

    // --------------------------------------------------
    // 🔒 VALIDATION
    // --------------------------------------------------
    if (!uuid) {
      req.flash('error', 'Ungültige Frage.');
      return res.redirect(req.get('Referrer') || '/');
    }

    if (!message || message.trim().length < 3) {
      req.flash('error', 'Bitte Problem beschreiben.');
      return res.redirect(req.get('Referrer') || '/');
    }

    // --------------------------------------------------
    // 🎯 AUTO ASSIGN (QMB)
    // --------------------------------------------------
    const assignee_id = await resolveQMB(
      req.pgClient,
      tenant_id
    );

    // --------------------------------------------------
    // 🧾 CREATE ISSUE
    // --------------------------------------------------
    const result = await req.pgClient.query(`
      INSERT INTO frage_issues (
        tenant_id,
        tenant_slug,
        frage_id,
        message,
        created_by,
        assigned_to,
        status,
        created_at
      )
      VALUES ($1,$2,$3,$4,$5,$6,'open', NOW())
      RETURNING id
    `, [
      tenant_id,
      tenant_slug,
      uuid,
      message.trim(),
      user.id,
      assignee_id
    ]);

    const issueId = result.rows[0].id;

    // --------------------------------------------------
    // 🔔 NOTIFICATION (QMB)
    // --------------------------------------------------
// --------------------------------------------------
// 🔔 NOTIFICATION (QMB)
// --------------------------------------------------
if (assignee_id) {

    await notificationService.createInAppNotification(
      req.pgClient,
      tenant_id,
      assignee_id,
      `⚠️ Problem bei Frage gemeldet`,
      `/qualitaetsradar/management/issues`
    );
  
  }

    // --------------------------------------------------
    // 📢 USER FEEDBACK
    // --------------------------------------------------
    req.flash(
      'success',
      '✅ Problem wurde an den QMB gemeldet.'
    );

    return res.redirect(req.get('Referrer') || '/');

  } catch (err) {

    console.error('[REPORT ISSUE] ❌', {
      message: err?.message,
      stack: err?.stack,
      tenant: req?.tenantUser?.tenant_id,
      user: req?.tenantUser?.id
    });

    req.flash(
      'error',
      '❌ Fehler beim Melden des Problems.'
    );

    return res.redirect(req.get('Referrer') || '/');
  }
};