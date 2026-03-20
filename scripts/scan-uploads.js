// 📁 scripts/scan-uploads.js
const fs = require('fs');
const path = require('path');
const { fileTypeFromFile } = require('file-type');
const { scanFile } = require('@tenant/middleware/antivirus.middleware');

const BASE_UPLOAD_DIR = path.resolve(__dirname, '../uploads');
const QUARANTINE_DIR = path.resolve(__dirname, '../uploads_quarantine');

// Erlaubte MIMEs
const allowedMimes = ['image/jpeg', 'image/png', 'application/pdf'];

async function scanDirectory(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      await scanDirectory(fullPath);
      continue;
    }

    try {
      const type = await fileTypeFromFile(fullPath);

      // ❌ Kein Typ oder nicht erlaubt
      if (!type || !allowedMimes.includes(type.mime)) {
        console.warn(`[SCAN] ❌ Ungültig: ${fullPath} (${type?.mime || 'unknown'})`);

        // Quarantäne-Verzeichnis vorbereiten
        fs.mkdirSync(QUARANTINE_DIR, { recursive: true });
        const destPath = path.join(QUARANTINE_DIR, path.basename(fullPath));

        fs.renameSync(fullPath, destPath);
        console.log(`[SCAN] 🚫 Datei verschoben nach Quarantäne: ${destPath}`);
        continue;
      }

      // 🛡️ Optional: Virenscan (nur wenn aktiviert)
      if (process.env.ENABLE_CLAMAV === 'true') {
        const result = await scanFile(fullPath);
        if (result.isInfected) {
          console.warn(`[SCAN] ⚠️ INFIZIERT: ${fullPath}`);
          fs.mkdirSync(QUARANTINE_DIR, { recursive: true });
          const destPath = path.join(QUARANTINE_DIR, path.basename(fullPath));
          fs.renameSync(fullPath, destPath);
          console.log(`[SCAN] 🚫 Datei verschoben nach Quarantäne: ${destPath}`);
        }
      }

      console.log(`[SCAN] ✅ OK: ${fullPath} (${type.mime})`);
    } catch (err) {
      console.error(`[SCAN] Fehler bei ${fullPath}:`, err.message);
    }
  }
}

(async () => {
  console.log('🔍 Starte Upload-Prüfung...');
  await scanDirectory(BASE_UPLOAD_DIR);
  console.log('✅ Upload-Prüfung abgeschlossen.');
})();
