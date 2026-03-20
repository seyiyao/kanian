// 📎 src/core/mailer/reportMailer.js
const transporter = require('./index');

/**
 * Report oder Export-Datei verschicken
 */
async function sendReport({ to, subject, text, attachments = [] }) {
  if (!to || !to.includes('@')) {
    throw new Error('Ungültige Empfängeradresse');
  }

  return transporter.sendMail({
    from: '"Kanian Reports" <reports@kanian.app>',
    to,
    subject,
    text,
    attachments,
  });
}

module.exports = { sendReport };
