// 📣 src/tenant/services/notification.service.js
const { sendNotificationMail } = require('../mailer/notificationMailer');
const transporter = require('../mailer');
const { sendPushToUser } = require('../automation/notify/push');
const { notifySlack, getTenantSetting } = require('../automation/notify/slack');
const fetch = require('node-fetch');

/**
 * 🔔 Einfache In-App-Notification (DB + optional Mail)
 */
async function sendNotification({ pgClient, userId, message, link = '' }) {
  if (!pgClient) throw new Error('❌ sendNotification: pgClient fehlt');
  if (!userId) throw new Error('❌ sendNotification: userId fehlt');
  if (!message) return;

  try {
    await pgClient.query(
      `INSERT INTO notifications (user_id, message, link, is_read, created_at)
       VALUES ($1, $2, $3, false, NOW())`,
      [userId, message, link]
    );

    // 📧 Mail-Fallback
    const { rows } = await pgClient.query(
      'SELECT email, name FROM users WHERE id = $1 LIMIT 1',
      [userId]
    );
    const user = rows[0];
    if (user?.email) {
      await sendNotificationMail({
        to: user.email,
        subject: '🔔 Erinnerung aus Kanian',
        text: `${message}\n\n${link ? `Mehr Info: ${(process.env.APP_URL || 'http://localhost:3000')}${link}` : ''}`,
      });
    }
  } catch (err) {
    console.error('❌ Fehler bei sendNotification:', err.message);
  }
}

/**
 * 🌍 Multi-Channel-Notification mit Eskalations-Level-Support
 */
async function notifyAll(client, tenantSlug, ticket, message = {}) {
  const { title, body, icon, severity = 'info' } = message;
  let pushSent = false, chatSent = false;

  // Farbcodierte Präfixe
  const prefix = {
    info: 'ℹ️',
    warning: '⚠️',
    critical: '🚨',
    severe: '🔥'
  }[severity] || '🔔';

  const msg = `${prefix} ${body || ''}`;

  // 🔹 Push an Assignee
  if (ticket.assignee_id) {
    await sendPushToUser(client, ticket.assignee_id, {
      title: `${prefix} ${title}`,
      body,
      url: `/tasks/${ticket.id}`
    });
    pushSent = true;
  }

  // 🔹 Slack / Teams
  const slackWebhook = await getTenantSetting(tenantSlug, 'slack_webhook_url');
  const teamsWebhook = await getTenantSetting(tenantSlug, 'teams_webhook_url');
  if (slackWebhook) {
    await notifySlack({
      tenantSlug,
      message: msg
    });    chatSent = true;
  }
  if (teamsWebhook) {
    await fetch(teamsWebhook, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: msg })
    });
    chatSent = true;
  }

  // 🔹 E-Mail-Fallback
  if (!pushSent && !chatSent) {
    const fallback = process.env.REPORT_RECEIVER_EMAIL || process.env.MAIL_USER;
    await transporter.sendMail({
      from: '"Kanian SLA" <no-reply@kanian.app>',
      to: fallback,
      subject: `${prefix} ${title}`,
      text: body
    });
  }

  console.log(`📢 [${severity.toUpperCase()}] Benachrichtigung gesendet → ${tenantSlug}`);
}


/**
 * 🧩 In-App Notification mit optionalem Multi-Channel Support
 */
async function createInAppNotification(pgClient, tenantId, userId, message, link = '', opts = {}) {
  try {
    await pgClient.query(
      `INSERT INTO notifications (tenant_id, user_id, message, link, is_read, created_at)
       VALUES ($1, $2, $3, $4, false, NOW())`,
      [tenantId, userId, message, link]
    );

    // Erweiterte Multi-Channel Ausleitung (optional)
    if (opts.push)
      await sendPushToUser(pgClient, userId, { title: 'Kanian', body: message, url: link });
    if (opts.slack)
      await notifySlack(tenantId, message);
    if (opts.email) {
      const { rows } = await pgClient.query('SELECT email FROM users WHERE id=$1', [userId]);
      const email = rows[0]?.email;
      if (email) {
        await sendNotificationMail({
          to: email,
          subject: '🔔 Kanian Benachrichtigung',
          text: `${message}\n\n${(process.env.APP_URL || 'http://localhost:3000')}${link || ''}`
        });
      }
    }

    console.log(`🔔 In-App Notification erstellt für User ${userId}: ${message}`);
  } catch (err) {
    console.error('❌ [createInAppNotification] Fehler:', err.message);
  }
}

module.exports = {
  sendNotification,
  notifyAll,
  createInAppNotification
};
