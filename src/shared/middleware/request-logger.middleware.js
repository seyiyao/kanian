const fs = require('fs');
const path = require('path');
const { DateTime } = require('luxon');

function requestLogger(req, res, next) {
  const tenant = req.tenantSlug || 'global';
  const userId = req.session?.user?.id || 'guest';
  const timestamp = DateTime.now().setZone('Europe/Berlin').toISO();

  const logMessage = `[${timestamp}] ${req.method} ${req.originalUrl} | IP: ${req.ip} | Tenant: ${tenant} | User: ${userId}`;

  // 📁 Log-Verzeichnis erstellen falls nötig
  const logDir = path.join(__dirname, `../../../logs/${tenant}`);
  if (!fs.existsSync(logDir)) {
    fs.mkdirSync(logDir, { recursive: true });
  }

  // 📝 Log-Datei pro Monat
  const fileName = `request-${DateTime.now().toFormat('yyyy-MM')}.log`;
  const logFile = path.join(logDir, fileName);

  // 📤 Log in Datei schreiben
  fs.appendFile(logFile, logMessage + '\n', err => {
    if (err) console.error('❌ Fehler beim Schreiben ins Request-Log:', err);
  });

  // Optional weiterhin in Konsole (für Dev)
  if (process.env.NODE_ENV === 'development') {
    console.info(logMessage);
  }

  next();
}

module.exports = { requestLogger };
