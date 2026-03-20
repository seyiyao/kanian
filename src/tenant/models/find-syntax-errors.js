// src/tenant/models/find-syntax-errors.js

const fs = require('fs');
const path = require('path');

const targetDir = path.resolve(__dirname, 'src'); // Passe an, falls nötig
const errors = [];

/**
 * Rekursives Durchsuchen aller .js-Dateien im Verzeichnis
 */
function scanDirectory(dir) {
  fs.readdirSync(dir).forEach(file => {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      scanDirectory(fullPath);
    } else if (file.endsWith('.js')) {
      checkFile(fullPath);
    }
  });
}

/**
 * Dateiinhalt nach verdächtigen Syntaxmustern prüfen
 */
function checkFile(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  const lines = content.split('\n');

  lines.forEach((line, index) => {
    const trimmed = line.trim();

    const suspiciousPatterns = [
      /^.*\)\);?$/,           // doppelte Klammern am Ende
      /\)\s*\(err\)/,       // schließende Klammer gefolgt von (err)
      /^\)\s*;?$/             // nur eine schließende Klammer
    ];

    if (suspiciousPatterns.some(pattern => pattern.test(trimmed))) {
      errors.push({
        file: filePath,
        line: index + 1,
        code: trimmed
      });
    }
  });
}

/**
 * Start der Analyse
 */
function main() {
  console.log('🔍 Suche nach verdächtigen schließenden Klammern...');
  scanDirectory(targetDir);

  if (errors.length > 0) {
    console.log(`\n❗ ${errors.length} mögliche Syntaxfehler gefunden:\n`);
    errors.forEach(err => {
      console.log(`→ ${err.file}:${err.line}\n   ⚠️  ${err.code}\n`);
    });
  } else {
    console.log('\n✅ Keine verdächtigen Klammern gefunden.');
  }
}

main();
