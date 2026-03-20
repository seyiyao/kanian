// 📬 src/core/controllers/notifications.controller.js
const { isUUID } = require('../../utils/type.utils');
const { getTenantSetting } = require('../automation/notify/slack'); // 🔧 Für Feature-Toggle

/**
 * 🔔 Liste ungelesener Benachrichtigungen (für Glocke)
 * Route: GET /notifications
 */
exports.list = async (req, res) => {
  try {
    const tenantId = req.session?.user?.tenant_id;
    const userId = req.session?.user?.id;

    if (!tenantId || !userId) {
      return res.status(401).json({ notifications: [] });
    }

    const { rows } = await req.pgClient.query(
      `SELECT id, message, link, created_at
         FROM notifications
        WHERE tenant_id = $1 AND user_id = $2 AND is_read = false
        ORDER BY created_at DESC
        LIMIT 20`,
      [tenantId, userId]
    );

    res.json({ notifications: rows });
  } catch (err) {
    console.error('❌ [Notifications.list]', err);
    res.status(500).json({ notifications: [] });
  }
};

/**
 * 📜 Liste aller Benachrichtigungen (Verlauf-Seite)
 * Route: GET /notifications/all
 */
exports.listAll = async (req, res) => {
  try {
    const tenantId = req.session?.user?.tenant_id;
    const tenantSlug = req.session?.user?.tenant_slug;
    const userId = req.session?.user?.id;

    if (!tenantId || !userId) {
return res.status(401).render('error', {
  layout: 'layout',
  errorCode: 401,
  errorTitle: 'Nicht autorisiert',
  errorMessage: 'Du bist nicht angemeldet oder deine Sitzung ist abgelaufen.'
});
    }

    // 🔢 Pagination
    const page = parseInt(req.query.page || '1', 10);
    const limit = 25;
    const offset = (page - 1) * limit;

    // 📊 Anzahl aller Notifications
    const countRes = await req.pgClient.query(
      `SELECT COUNT(*) AS total
         FROM notifications
        WHERE tenant_id = $1 AND user_id = $2`,
      [tenantId, userId]
    );

    const totalCount = parseInt(countRes.rows[0].total, 10);
    const totalPages = Math.ceil(totalCount / limit);

    // 📋 Notifications abrufen (mit Pagination)
    const { rows } = await req.pgClient.query(
      `SELECT id, message, link, is_read, created_at
         FROM notifications
        WHERE tenant_id = $1 AND user_id = $2
        ORDER BY created_at DESC
        LIMIT $3 OFFSET $4`,
      [tenantId, userId, limit, offset]
    );

    // ⚙️ Optionales Feature-Toggle: Live Push (Premium)
    const enableLivePush = await getTenantSetting(tenantSlug, 'enable_live_push');

    res.render('notifications_history', {
      notifications: rows,
      pagination: { page, totalPages, totalCount },
      queryString: '', // vorbereitet für Filter später
      enableLivePush: !!enableLivePush
    });
  } catch (err) {
    console.error('❌ [Notifications.listAll]', err);
res.status(500).render('error', {
  layout: 'layout',
  errorCode: 500,
  errorTitle: 'Interner Fehler',
  errorMessage: err.message || 'Ein unerwarteter Fehler ist aufgetreten.'
});
  }
};

/**
 * 🧩 Markiert Notification als gelesen
 * Route: POST /notifications/:id/read
 */
exports.markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const tenantId = req.session?.user?.tenant_id;
    const userId = req.session?.user?.id;

    if (!isUUID(id) || !tenantId || !userId) {
      return res.status(400).json({ success: false, message: 'Ungültige Parameter' });
    }

    const result = await req.pgClient.query(
      `UPDATE notifications
          SET is_read = true
        WHERE id = $1 AND tenant_id = $2 AND user_id = $3`,
      [id, tenantId, userId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Notification nicht gefunden' });
    }

    res.json({ success: true });
  } catch (err) {
    console.error('❌ [Notifications.markAsRead]', err);
    res.status(500).json({ success: false, message: 'Interner Fehler' });
  }
};
