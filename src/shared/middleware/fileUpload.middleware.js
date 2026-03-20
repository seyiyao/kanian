const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const { fileTypeFromFile } = require('file-type');
const { scanFile } = require('./antivirus.middleware');

/**
 * 🔹 Pfadauflösung basierend auf Tenant + Modul + Entity
 */
function resolveUploadPath(req, moduleName, entityId) {
  const tenant = req.tenantSlug || 'defaultTenant';
  const baseDir = path.join(process.cwd(), 'uploads', tenant);
  const uploadDir = path.join(baseDir, moduleName, entityId);
  fs.mkdirSync(uploadDir, { recursive: true });
  return uploadDir;
}

/**
 * 🔹 Haupt-Upload-Middleware
 * Unterstützt: single / array / fields
 * ❗ Speichert NUR physisch
 * ❗ DB-Speicherung erfolgt IM SERVICE
 */
function createUploader(moduleName = 'generic', opts = {}) {

  const { field = 'file', multiple = false, maxCount = 1 } = opts;

  const allowedMimes = process.env.ALLOWED_UPLOAD_MIME?.split(',') || [
    'image/jpeg',
    'image/png',
    'image/webp',
    'application/pdf',
    'application/msword',
    'video/mp4',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  ];

  const maxSize =
    parseInt(process.env.MAX_UPLOAD_SIZE_MB || '50', 10) * 1024 * 1024;

  const storage = multer.diskStorage({

    destination: (req, file, cb) => {

      // ✅ PHASE 2 FIX
      if (!req.uploadEntityId) {
        req.uploadEntityId = uuidv4();
      }

      cb(null, resolveUploadPath(req, moduleName, req.uploadEntityId));
    },

    filename: (req, file, cb) => {

      // ✅ Absicherung (falls direkt filename aufgerufen wird)
      if (!req.uploadEntityId) {
        req.uploadEntityId = uuidv4();
      }

      const ext = path.extname(file.originalname).toLowerCase();
      const safeBase = path
        .basename(file.originalname, ext)
        .replace(/\W+/g, '_');

      const newName = `${safeBase}_${Date.now()}${ext}`;

      const tenant = req.tenantSlug || 'defaultTenant';
      const entityId = req.uploadEntityId;

      file.webPath = `/files/${tenant}/${moduleName}/${entityId}/${newName}`;
      file.localPath = path.join(
        resolveUploadPath(req, moduleName, entityId),
        newName
      );

      cb(null, newName);
    }
  });

  const fileFilter = (req, file, cb) => {
    if (!allowedMimes.includes(file.mimetype)) {
      return cb(new Error(`❌ Dateityp nicht erlaubt: ${file.mimetype}`), false);
    }
    cb(null, true);
  };

  const uploader = multer({
    storage,
    fileFilter,
    limits: { fileSize: maxSize }
  });

  const uploadMw = opts.fields
    ? uploader.fields(opts.fields)
    : multiple
      ? uploader.array(field, maxCount)
      : uploader.single(field);

  /**
   * 🔐 Sicherheitsprüfung
   */
  const securityCheckMw = async (req, res, next) => {

    let files = [];

    if (opts.fields && req.files && typeof req.files === 'object' && !Array.isArray(req.files)) {
      Object.values(req.files).forEach(arr => files.push(...arr));
    } else if (multiple && Array.isArray(req.files)) {
      files = req.files;
    } else if (req.file) {
      files = [req.file];
    }

    if (!files.length) return next();

    try {

      for (const file of files) {

        const type = await fileTypeFromFile(file.localPath).catch(() => null);

        if (type && !allowedMimes.includes(type.mime)) {
          fs.unlinkSync(file.localPath);
          return res.status(400).send('❌ Ungültiger Dateityp erkannt.');
        }

        if (process.env.ENABLE_CLAMAV === 'true') {
          const result = await scanFile(file.localPath);
          if (result?.isInfected) {
            fs.unlinkSync(file.localPath);
            return res.status(400).send('❌ Datei enthält Malware.');
          }
        }
      }

      next();

    } catch (err) {

      console.error('[Upload-Security] Fehler:', err);

      for (const f of files) {
        if (f?.localPath && fs.existsSync(f.localPath)) {
          fs.unlinkSync(f.localPath);
        }
      }

      return res.status(500).send('❌ Sicherheitsfehler beim Upload.');
    }
  };

  return [uploadMw, securityCheckMw];
}

module.exports = createUploader;
