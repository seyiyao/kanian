const { exec } = require('child_process');
const path = require('path');
const fs = require('fs');

function backupTenantDatabase({ dbName, user, password, host = 'localhost' }) {
  const timestamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
  const backupDir = path.resolve(__dirname, '../../../../backups');
  fs.mkdirSync(backupDir, { recursive: true });

  const filePath = path.join(backupDir, `${dbName}-${timestamp}.sql`);

  const cmd = `PGPASSWORD="${password}" pg_dump -h ${host} -U ${user} -F c -d ${dbName} -f "${filePath}"`;

  exec(cmd, (err, stdout, stderr) => {
    if (err) {
      console.error('❌ Backup fehlgeschlagen:', stderr);
    } else {
      console.log(`✅ Backup erfolgreich: ${filePath}`);
    }
  });
}

module.exports = { backupTenantDatabase };
