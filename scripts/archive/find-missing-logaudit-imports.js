// scripts/find-missing-logaudit-imports.js
const fs = require('fs');
const path = require('path');

// Starte im src/ Verzeichnis
const startDir = path.join(__dirname, '../src');

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);

  list.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);

    if (stat && stat.isDirectory()) {
      results = results.concat(walk(filePath));
    } else if (file.endsWith('.js')) {
      results.push(filePath);
    }
  });

  return results;
}

function findMissingLogAuditImports() {
  const files = walk(startDir);

  const missingImports = [];

  files.forEach(file => {
    const content = fs.readFileSync(file, 'utf8');

    if (content.includes('logAudit(') && !content.includes('require') && !content.includes('logAudit')) {
      // Kein require oder import von logAudit gefunden
      missingImports.push(file);
    } else if (content.includes('logAudit(') && !content.match(/require\((['"].*audit-client['"])\)/)) {
      missingImports.push(file);
    }
  });

  if (missingImports.length === 0) {
    console.log('✅ Alle Dateien mit logAudit() haben bereits den korrekten Import.');
  } else {
    console.log('🚨 Fehlende logAudit Imports gefunden:');
    missingImports.forEach(file => console.log(`- ${file}`));
  }
}

findMissingLogAuditImports();
