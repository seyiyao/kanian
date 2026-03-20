const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..'); // zum Projekt-Root
const ignoreDirs = ['node_modules', '.git', 'logs'];

function scanDir(dir) {
  const files = fs.readdirSync(dir);

  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      if (!ignoreDirs.includes(file)) scanDir(fullPath);
    } else if (file.endsWith('.js')) {
      const content = fs.readFileSync(fullPath, 'utf8');
      const lines = content.split('\n');
      lines.forEach((line, index) => {
        if (
          line.match(/[^_]id\b/) &&                // id, aber nicht z.B. `user_id`
          !line.includes('uuid') &&
          !line.includes('asset_id') &&
          !line.includes('kategorie_id')
        ) {
          console.log(`⚠️  ${fullPath}:${index + 1} → ${line.trim()}`);
        }
      });
    }
  }
}

console.log('🔍 Suche nach potenziell falschen "id"-Verwendungen ...\n');
scanDir(rootDir);
console.log('\n✅ Überprüfung abgeschlossen.');
