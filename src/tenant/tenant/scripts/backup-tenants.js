// src/core/tenant/scripts/backup-tenants.js
require('dotenv').config();
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');
const fetch = require('node-fetch');
const AdmZip = require('adm-zip');
const { adminPool, getAllTenants } = require('../tenants'); // 🔑 Holt Tenants inkl. Passwort (entschlüsselt!)

// ➕ pg_dump sichtbar machen, falls nicht im globalen PATH
process.env.PATH = `${process.env.PATH};C:\\Program Files\\PostgreSQL\\17\\bin`;

const backupDir = path.resolve(__dirname, '../backups');
const now = new Date();
const results = [];

fs.mkdirSync(backupDir, { recursive: true });

/**
 * 🔔 Slack-Alarm senden (optional)
 */
function sendSlackAlert(message) {
  if (!process.env.SLACK_WEBHOOK_URL) return;
  fetch(process.env.SLACK_WEBHOOK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: message })
  }).catch(err => console.error('❌ Slack-Webhook fehlgeschlagen:', err));
}

(async () => {
  try {
    // 🔎 Hole alle aktiven Tenants mit entschlüsseltem Passwort
    const tenants = await getAllTenants();

    // 🧹 Alte Backups (>30 Tage) löschen
    const files = fs.readdirSync(backupDir);
    const cutoff = Date.now() - 1000 * 60 * 60 * 24 * 30;
    for (const file of files) {
      const filePath = path.join(backupDir, file);
      const stat = fs.statSync(filePath);
      if (stat.mtimeMs < cutoff) {
        fs.unlinkSync(filePath);
        console.log(`🪩 Altes Backup gelöscht: ${file}`);
      }
    }

    for (const { slug, db_name, host, user, password } of tenants) {
      const timestamp = now.toISOString().split('T')[0];
      const fileBase = `${slug}_${timestamp}`;
      const filePath = path.join(backupDir, `${fileBase}.sql`);
      const zipPath = path.join(backupDir, `${fileBase}.zip`);
      let status = 'success';

      try {
        if (!password) throw new Error('Kein Passwort verfügbar');

        // 📦 Dump DB (pg_dump → komprimiertes Format)
        execSync(
          `pg_dump -U ${user} -h ${host} -Fc ${db_name} > "${filePath}"`,
          { env: { ...process.env, PGPASSWORD: password } }
        );

        // 🔐 Zippen + Original löschen
        const zip = new AdmZip();
        zip.addLocalFile(filePath);
        zip.writeZip(zipPath);
        fs.unlinkSync(filePath);

        console.log(`✅ Backup für ${slug} gespeichert: ${zipPath}`);

        // 📘 Audit-Log zentral in Core-DB schreiben
        await adminPool.query(
          `INSERT INTO audit_log 
             (tenant_slug, user_id, action, module, description, event_type, ip)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [
            slug,
            process.env.SYSTEM_USER_ID || '00000000-0000-0000-0000-000000000000',
            'TENANT_BACKUP',
            'Backup',
            `Backup erstellt: ${fileBase}.zip`,
            'BACKUP_CREATED',
            '127.0.0.1'
          ]
        );

      } catch (err) {
        status = 'failed';
        console.error(`❌ Backup fehlgeschlagen für ${slug}:`, err.message);
        sendSlackAlert(`❌ Backup fehlgeschlagen für ${slug}: ${err.message}`);
      }

      results.push({
        tenant: slug,
        db: db_name,
        file: `${fileBase}.zip`,
        timestamp: now.toISOString(),
        status
      });
    }
  } catch (err) {
    console.error('Fehler beim Backup-Prozess:', err);
  } finally {
    await adminPool.end();

    // 📄 Ergebnis speichern (JSON & YAML)
    const resultJson = path.join(
      backupDir,
      `backup-report-${now.toISOString().split('T')[0]}.json`
    );
    const resultYaml = resultJson.replace(/\.json$/, '.yml');

    fs.writeFileSync(resultJson, JSON.stringify(results, null, 2));
    fs.writeFileSync(resultYaml, yaml.dump(results));

    console.log('📃 JSON/YAML Reports gespeichert.');
  }
})();
