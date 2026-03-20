// 📬 src/core/mailer/securityMailer.js
const transporter = require('./index');

/**
 * 2FA-Code senden
 */
async function send2FACode(email, code) {
  return transporter.sendMail({
    from: '"Kanian Security" <no-reply@kanian.app>',
    to: email,
    subject: '🛡️ Dein 2FA-Code',
    text: `Dein Sicherheitscode lautet: ${code}\n\nGültig für 10 Minuten.`,
  });
}

/**
 * Passwort-Reset-Link
 */
async function sendPasswordReset(email, link) {
  return transporter.sendMail({
    from: '"Kanian Security" <no-reply@kanian.app>',
    to: email,
    subject: '🔑 Passwort zurücksetzen',
    html: `
      <p>Hallo,</p>
      <p>Klicke auf den folgenden Link, um dein Passwort zurückzusetzen:</p>
      <p><a href="${link}">${link}</a></p>
      <p>Dieser Link ist 30 Minuten gültig.</p>
    `,
  });
}

/**
 * Admin-Alarm
 */
async function notifyAdmin(subject, message) {
  return transporter.sendMail({
    from: '"Kanian System" <no-reply@kanian.app>',
    to: process.env.ALERT_EMAIL || 'alerts@kanian.app',
    subject,
    text: message,
  });
}

/**
 * Passwort-Reminder (z. B. nach 100 Tagen)
 */
async function sendPasswordReminder(user) {
  return transporter.sendMail({
    from: '"Kanian Security" <no-reply@kanian.app>',
    to: user.email,
    subject: '🔒 Erinnerung: Passwort ändern',
    html: `
      <p>Hallo ${user.name},</p>
      <p>dein Passwort wurde seit über 100 Tagen nicht geändert.</p>
      <p><a href="${process.env.APP_URL}/force-password">🔑 Passwort jetzt ändern</a></p>
    `,
  });
}

module.exports = {
  send2FACode,
  sendPasswordReset,
  notifyAdmin,
  sendPasswordReminder,
};
