// scripts/restore-backups.js

const fs = require('fs');
const path = require('path');

const targetFolder = path.join(__dirname, '../src'); // Passe an, falls nötig

// Hilfsfunktion: alle .bak Dateien rekursiv finden
function getAllBackupFiles(dirPath, arrayOfFiles = []) {
  const files = fs.readdirSync(dirPath);

  files.forEach(file => {
    const fullPath = path.join(dirPath, file);
    if (fs.statSync(fullPath).isDirectory()) {
      arrayOfFiles = getAllBackupFiles(fullPath, arrayOfFiles);
    } else if (fullPath.endsWith('.bak')) {
      arrayOfFiles.push(fullPath);
    }
  });

  return arrayOfFiles;
}

// Restore-Funktion
function restoreBackupFile(backupFilePath) {
  const originalFilePath = backupFilePath.replace(/\.bak$/, '');

  fs.copyFileSync(backupFilePath, originalFilePath);
  console.log(`✅ Wiederhergestellt: ${originalFilePath}`);
}

// Script starten
(function main() {
  console.log('🛠️ Starte Wiederherstellung der Backup-Dateien (.bak) ➔ Originaldateien');

  const backupFiles = getAllBackupFiles(targetFolder);

  if (backupFiles.length === 0) {
    console.log('ℹ️ Keine Backup-Dateien gefunden.');
    return;
  }

  backupFiles.forEach(restoreBackupFile);

  console.log(`\n🎉 Fertig! ${backupFiles.length} Datei(en) wurden erfolgreich wiederhergestellt.`);
})();
