const multer = require('multer');
const path = require('path');
const fs = require('fs');

function createImportUploader() {

  const storage = multer.diskStorage({
    destination: function (req, file, cb) {
      const dir = path.join(process.cwd(), 'tmp', 'imports');
      fs.mkdirSync(dir, { recursive: true });
      cb(null, dir);
    },
    filename: function (req, file, cb) {
      const safeName = file.originalname.replace(/[^\w.-]/g, '_');
      cb(null, Date.now() + '-' + safeName);
    }
  });

  const fileFilter = (req, file, cb) => {
    const allowed = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel',
      'text/csv'
    ];

    if (!allowed.includes(file.mimetype)) {
      return cb(new Error('❌ Ungültiger Dateityp.'), false);
    }

    cb(null, true);
  };

  const uploader = multer({
    storage,
    fileFilter,
    limits: { fileSize: 10 * 1024 * 1024 }
  });

  // 🔐 Wrapper gegen Multer-Crash
  return function (req, res, next) {
    uploader.single('file')(req, res, function (err) {
      if (err) {
        console.error('[Import Upload Error]', err.message);
        return res.redirect(
          '/qualitaetsradar/management/templates/import'
        );
      }
      next();
    });
  };
}

module.exports = createImportUploader;