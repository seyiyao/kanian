// 📁 src/core/automation/cron/packageAudit.job.js
const { exec } = require('child_process');
const cron = require('node-cron');
const { notifySlack } = require('../notify/slack');
const { sendTeamsMessage } = require('../notify/teams');
const { coreAudit } = require('../../utils/coreAuditLogger'); // ✅ nutzt neuen zentralen Logger

/**
 * 🔐 Automatischer npm-Audit & Cleanup-Job
 * Läuft täglich 04:15 Uhr (Berlin)
 */
async function runPackageAudit() {
  console.log('🔍 [CRON] Starte automatisches npm-Audit & Cleanup …');
  const start = Date.now();
  const isProd = process.env.NODE_ENV === 'production';
  const timestamp = new Date().toLocaleString('de-DE', { timeZone: 'Europe/Berlin' });

  try {
    // 1️⃣ Audit durchführen
    const auditResult = await execShell(
      `npm audit fix ${isProd ? '--omit=dev' : '--force --legacy-peer-deps'} --json`
    );

    // 2️⃣ Cleanup (redundante Pakete entfernen)
    await execShell('npm prune');
    await execShell('npm dedupe');

    const duration = ((Date.now() - start) / 1000).toFixed(1);

    // 3️⃣ Ergebnis zusammenfassen
    let summary = {};
    try {
      summary = JSON.parse(auditResult);
    } catch {
      summary = {};
    }

    const fixed =
      summary.metadata?.vulnerabilities
        ? Object.entries(summary.metadata.vulnerabilities)
            .map(([k, v]) => `${k}: ${v}`)
            .join(', ')
        : 'keine Angabe';

    const msg =
      `✅ **npm-Audit abgeschlossen** (${timestamp})\n` +
      `• Umgebung: ${isProd ? 'PROD' : 'DEV'}\n` +
      `• Dauer: ${duration}s\n` +
      `• Gefixte Schwachstellen: ${fixed}\n` +
      '• Cleanup erfolgreich ausgeführt (prune + dedupe).';

    // 4️⃣ Konsolen-, Slack- & Teams-Meldung
    console.log(msg);
    await Promise.all([
      notifySlack('core', msg).catch(() => {}),
      sendTeamsMessage('core', msg).catch(() => {})
    ]);

    // 5️⃣ Zentrale Audit-DB
    await coreAudit.success(msg, {
      duration,
      summary: fixed
    });
  } catch (err) {
    const failMsg =
      `❌ npm-Audit-Fehler (${timestamp}): ${err.message}\n` +
      'Audit-Job abgebrochen. Bitte manuell prüfen.';

    console.error(failMsg);

    // Slack + Teams
    await Promise.all([
      notifySlack('core', failMsg).catch(() => {}),
      sendTeamsMessage('core', failMsg).catch(() => {})
    ]);

    // Fehler im Audit protokollieren
    await coreAudit.error(failMsg, { summary: 'npm audit Fehler' });
  }
}

/**
 * 🔧 Shell-Helper (Promise-basiert)
 */
function execShell(cmd) {
  return new Promise((resolve, reject) => {
    const child = exec(cmd, { cwd: process.cwd(), maxBuffer: 1024 * 1024 });
    let output = '';

    child.stdout.on('data', (data) => {
      output += data;
      process.stdout.write(`[npm] ${data}`);
    });
    child.stderr.on('data', (data) => process.stderr.write(`[npm ERR] ${data}`));
    child.on('exit', (code) =>
      code === 0 ? resolve(output) : reject(new Error(`${cmd} (Exit ${code})`))
    );
  });
}

/**
 * 🕓 Cronjob-Registrierung (täglich 04:15 Uhr)
 */
function registerPackageAuditJob() {
  cron.schedule('15 4 * * *', runPackageAudit, { timezone: 'Europe/Berlin' });
  console.log('✅ Package-Audit-Cronjob registriert (täglich 04:15 Uhr)');
}

module.exports = { registerPackageAuditJob, runPackageAudit };
