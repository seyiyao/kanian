// 📁 /scripts/security-audit.js
const { exec } = require('child_process');

console.log('🔒 Starte Security Audit (npm audit – ohne Dev-Abhängigkeiten) …');

// Neu: --omit=dev ersetzt --production
exec('npm audit --omit=dev --json', (err, stdout, stderr) => {
  if (err && !stdout) {
    console.error('❌ Fehler bei npm audit:', err.message);
    process.exit(1);
  }

  try {
    const result = JSON.parse(stdout);
    const { vulnerabilities, metadata } = result;

    const total = metadata.totalDependencies;
    const issues = metadata.vulnerabilities;

    console.log(`📦 Abhängigkeiten gescannt: ${total}`);
    console.log('🛡️ Gefundene Schwachstellen:');
    console.table(issues);

    const critical = issues.critical || 0;
    const high = issues.high || 0;

    if (critical > 0 || high > 0) {
      console.error(`🚨 ${critical} kritische und ${high} hohe Schwachstellen gefunden!`);
      process.exit(1);
    } else {
      console.log('✅ Keine kritischen/high Schwachstellen gefunden.');
      process.exit(0);
    }
  } catch (parseErr) {
    console.error('❌ Fehler beim Parsen des Audit-Outputs:', parseErr.message);
    console.error('stdout:', stdout);
    process.exit(1);
  }
});
