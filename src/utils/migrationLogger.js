'use strict';

const fs = require('fs');
const path = require('path');
const { DateTime } = require('luxon');

/**
 * Migration Logger (mandantenfaehig)
 * @param {string} message - Lognachricht
 * @param {string} [tenantSlug='global'] - Optionaler Mandant (z.B. "apotheken", "kanian")
 */
function logMigration(message, tenantSlug = 'global') {
  if (!message) {
    throw new Error('MigrationLogger: message ist erforderlich.');
  }

  const safeTenant = tenantSlug || 'global';

  const logDir = path.join(
    __dirname,
    '../../logs/migrations',
    safeTenant
  );

  const timestamp = DateTime.now()
    .setZone('Europe/Berlin')
    .toISO();

  const logEntry = `[${timestamp}] ${message}\n`;

  if (!fs.existsSync(logDir)) {
    fs.mkdirSync(logDir, { recursive: true });
  }

  const migrationLogFile = path.join(
    logDir,
    'database-migrations.log'
  );

  console.log(logEntry.trim());
  fs.appendFileSync(migrationLogFile, logEntry, {
    encoding: 'utf8'
  });
}

module.exports = { logMigration };