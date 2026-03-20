// 📁 src/core/admin/setup-token/utils/notify-admin.util.js

const nodemailer = require('nodemailer');
const https = require('https');
const { URL } = require('url');

/**
 * 📧 Admin-Benachrichtigung per Mail
 */
async function notifyAdmin(subject, message) {
  const transporter = nodemailer.createTransport({
    host: process.env.MAIL_HOST,
    port: parseInt(process.env.MAIL_PORT || '587', 10),
    secure: false,
    auth: {
      user: process.env.MAIL_USER,
      pass: process.env.MAIL_PASS
    }
  });

  await transporter.sendMail({
    from: `"Kanian Core" <${process.env.MAIL_FROM || process.env.MAIL_USER}>`,
    to: process.env.ADMIN_EMAIL || 'admin@localhost',
    subject,
    html: `<p>${message}</p>`
  });
}

/**
 * 💬 Slack-Notification (optional)
 */
async function notifySlack(text) {
  const webhookUrl = process.env.SLACK_WEBHOOK_URL;
  if (!webhookUrl || !webhookUrl.startsWith('https://')) {
    return;
  }

  const data = JSON.stringify({ text });

  const url = new URL(webhookUrl);
  const options = {
    hostname: url.hostname,
    path: url.pathname + url.search,
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': data.length
    }
  };

  return new Promise((resolve, reject) => {
    const req = https.request(options, (res) => {
      res.statusCode === 200
        ? resolve()
        : reject(new Error(`Slack webhook failed: ${res.statusCode}`));
    });
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

module.exports = { notifyAdmin, notifySlack };
