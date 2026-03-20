// scripts/find-logaction-issues.js
const fs = require('fs');
const path = require('path');

const targetDir = path.join(__dirname, '../src'); // Das Verzeichnis, wo gesucht wird
const searchTerm = 'logAction(';

function findLogActionIssues(dir) {
  const results = [];

  const files = fs.readdirSync(dir);

  files.forEach(file => {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      // Rekursiv in Unterverzeichnisse gehen
      results.push(...findLogActionIssues(fullPath));
    } else if (stat.isFile() && fullPath.endsWith('.js')) {
      const content = fs.readFileSync(fullPath, 'utf8');

      if (content.includes(searchTerm)) {
        const lines = content.split('\n');
        lines.forEach((line, idx) => {
          if (line.includes(searchTerm)) {
            results.push({
              file: fullPath,
              line: idx + 1,
              content: line.trim()
            });
          }
        });
      }
    }
  });

  return results;
}

// 🔍 Suche starten
const issues = findLogActionIssues(targetDir);

if (issues.length === 0) {
  console.log('✅ Keine logAction() Probleme gefunden.');
} else {
  console.log(`🚨 Gefundene logAction()-Verwendungen: (${issues.length} Treffer)\n`);
  issues.forEach(issue => {
    console.log(`📂 Datei: ${issue.file}`);
    console.log(`   Zeile ${issue.line}: ${issue.content}\n`);
  });
}
