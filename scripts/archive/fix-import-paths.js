const fs = require('fs');
const path = require('path');
const glob = require('glob');

const projectRoot = path.resolve(__dirname, '..');

console.log('🛠️  Starte automatische Import-Pfad-Reparatur...\n');

const allJsFiles = glob.sync(`${projectRoot}/**/*.js`, {
  ignore: ['**/node_modules/**', '**/scripts/fix-import-paths.js']
});

const requireRegex = /require\(['"`](.+?)['"`]\)/g;

allJsFiles.forEach(filePath => {
  let content = fs.readFileSync(filePath, 'utf8');
  let originalContent = content;
  let modified = false;

  const matches = [...content.matchAll(requireRegex)];

  for (const match of matches) {
    const requiredPath = match[1];

    if (requiredPath.startsWith('.') === false) continue; // nur relative

    const absRequired = path.resolve(path.dirname(filePath), requiredPath);

    if (fs.existsSync(absRequired + '.js') || fs.existsSync(absRequired)) continue;

    // Datei existiert nicht – suche im Projekt
    const requiredFileName = path.basename(requiredPath);

    const candidates = glob.sync(`${projectRoot}/**/${requiredFileName}.js`, {
      ignore: ['**/node_modules/**']
    });

    if (candidates.length === 1) {
      const correctAbsPath = candidates[0];
      const relative = path.relative(path.dirname(filePath), correctAbsPath).replace(/\\/g, '/');
      const fixedPath = relative.startsWith('.') ? relative : './' + relative;

      console.log(`✅ ${path.basename(filePath)} → ${requiredPath} => ${fixedPath}`);

      const escaped = requiredPath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const pattern = new RegExp(`require\\(['"\`]${escaped}['"\`]\\)`, 'g');

      content = content.replace(pattern, `require('${fixedPath}')`);
      modified = true;
    } else if (candidates.length > 1) {
      console.warn(`❓ Mehrere Kandidaten für ${requiredPath} in ${filePath}:\n`, candidates);
    } else {
      console.warn(`❌ Kein Treffer für ${requiredPath} in ${filePath}`);
    }
  }

  if (modified) {
    fs.writeFileSync(filePath + '.bak', originalContent, 'utf8'); // optionales Backup
    fs.writeFileSync(filePath, content, 'utf8');
  }
});

console.log('\n🏁 Fertig. Alle Dateien geprüft.');
