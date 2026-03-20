const NodeClam = require('clamscan');
const fs = require('fs');

let clamscanInstance;

async function initClamScan() {
  const clamscan = await new NodeClam().init({
    removeInfected: false,
    quarantineInfected: false,
    scanLog: null,
    debugMode: false,
    fileList: null,
    scanRecursively: true,
    clamdscan: {
      socket: false,
      host: '127.0.0.1',
      port: 3310,
      timeout: 60000,
      localFallback: true
    }
  });
  clamscanInstance = clamscan;
}

/**
 * 🔹 Scan einzelne Datei (wird in fileUpload.middleware genutzt)
 */
async function scanFile(filePath) {
  if (!clamscanInstance) {
    throw new Error('❌ ClamAV nicht initialisiert. Bitte initClamScan() aufrufen.');
  }
  return clamscanInstance.isInfected(filePath);
}

/**
 * 🔹 Middleware: Upload sofort scannen
 */
function scanUploadedFile(fieldName) {
  return async (req, res, next) => {
    try {
      const file = req.file;
      if (!file) return next();

      const { isInfected, viruses } = await scanFile(file.path);

      if (isInfected) {
        fs.unlinkSync(file.path);
        return res.status(400).json({
          success: false,
          error: '⚠️ Datei enthält Viren und wurde blockiert.',
          details: viruses
        });
      }
      next();
    } catch (err) {
      console.error('🛡️ Fehler beim Virenscan:', err);
      res.status(500).json({ success: false, error: '❌ Fehler beim Virenscan' });
    }
  };
}

module.exports = {
  initClamScan,
  scanFile,
  scanUploadedFile
};
