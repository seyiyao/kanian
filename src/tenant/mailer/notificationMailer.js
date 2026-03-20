// 📬 src/core/mailer/notificationMailer.js
const transporter = require('./index');

/**
 * E-Mail-Benachrichtigung verschicken
 * @param {Object} options
 * @param {string} options.to - Empfängeradresse
 * @param {string} options.subject - Betreff
 * @param {string} options.text - Nachrichtentext
 */
async function sendNotificationMail({ to, subject, text }) {
  if (!to || !to.includes('@')) {
    throw new Error('❌ Ungültige Empfängeradresse');
  }

  return transporter.sendMail({
    from: '"Kanian Notifications" <no-reply@kanian.app>',
    to,
    subject,
    text,
  });
}

module.exports = { sendNotificationMail };
