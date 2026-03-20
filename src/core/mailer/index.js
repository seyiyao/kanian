// 📬 src/core/mailer/index.js
const nodemailer = require('nodemailer');

/**
 * ✉️ Sicherer Lazy-Mailer
 * - Verhindert Absturz, wenn .env fehlt (z. B. bei Jest-Tests)
 * - Erstellt echten SMTP-Transporter, wenn Umgebungsvariablen vorhanden sind
 * - Sonst Dummy-Transporter (Test-/Offline-Modus)
 */

let transporter = null;

function getTransporter() {
  if (!transporter) {
    const { MAIL_HOST, MAIL_USER, MAIL_PASSWORD, MAIL_PORT, MAIL_SECURE } = process.env;

    if (!MAIL_HOST || !MAIL_USER) {
      console.warn('⚠️ Mail-Konfiguration unvollständig – Fallback-Mailer aktiviert');

      // 🧩 Dummy-Mailer für Tests / lokale Entwicklung
      transporter = {
        sendMail: async (options = {}) => {
          console.log('📭 [DummyMailer] sendMail übersprungen:');
          console.log('   →', options.subject || '(kein Betreff)');
          return { accepted: [], rejected: [], response: '250 OK (dummy)' };
        },
      };
    } else {
      // 📡 Echter SMTP-Transporter
      transporter = nodemailer.createTransport({
        host: MAIL_HOST,                  // z. B. smtp.kanian.app
        port: MAIL_PORT || 587,
        secure: MAIL_SECURE === 'true',   // true = 465 (SSL), false = 587 (STARTTLS)
        auth: {
          user: MAIL_USER,
          pass: MAIL_PASSWORD,
        },
      });

      console.log(`📨 Mailer initialisiert → ${MAIL_HOST}:${MAIL_PORT || 587}`);
    }
  }

  return transporter;
}

module.exports = getTransporter();
