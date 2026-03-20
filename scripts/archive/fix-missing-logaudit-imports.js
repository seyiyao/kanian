// scripts/fix-missing-logaudit-imports.js
const fs = require('fs');
const path = require('path');

// Ergebnis von vorherem Scan (könnte auch dynamisch sein)
const filesToFix = [
  path.join(__dirname, '@infrastructure/audit/audit-client.js'),
  path.join(__dirname, '../src/modules/admin/users/controllers/admin-user.controller.js')
];

// Text der eingefügt werden soll
const importStatement = 'const { logAudit } = require(\'@tenant/logger/audit-client\');\n';

filesToFix.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');

  if (!content.includes('logAudit')) {
    console.log(`⚠️  Überspringe ${file}, enthält kein logAudit.`);
    return;
  }

  if (!content.includes('require') || !content.includes('audit-client')) {
    console.log(`🛠️  Fixing ${file}...`);

    // Backup machen
    fs.copyFileSync(file, file + '.bak');

    // Import einfügen am Anfang
    content = importStatement + content;

    fs.writeFileSync(file, content, 'utf8');
  }
});

console.log('🎉 Alle fehlenden Imports wurden hinzugefügt! Backups mit .bak erstellt.');
