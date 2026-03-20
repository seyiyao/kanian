const multer = require('multer');
const path = require('path');
const fs = require('fs');

function createUploader(baseRelativePath, subFolder = '', allowedTypes = [], prefix = 'file') {
  const year = new Date().getFullYear().toString();
  const subPath = Array.isArray(subFolder) ? path.join(...subFolder) : subFolder;
  const absPath = path.resolve(__dirname, '../../', baseRelativePath, year, subPath);

  fs.mkdirSync(absPath, { recursive: true });

  const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, absPath),
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
      const cleanName = file.originalname.replace(/\s+/g, '-').replace(/[^a-zA-Z0-9.\-_]/g, '');
      cb(null, `${prefix}_${uniqueSuffix}-${cleanName}`);
    }
  });

  const fileFilter = (req, file, cb) => {
    if (allowedTypes.length === 0 || allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('❌ Datei-Typ nicht erlaubt: ' + file.mimetype), false);
    }
  };

  return multer({
    storage,
    fileFilter,
    limits: {
      fileSize: 5 * 1024 * 1024 // 5 MB Limit 🛡️
    }
  });
}

module.exports = createUploader;
