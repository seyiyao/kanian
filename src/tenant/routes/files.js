// 📁 src/core/routes/files.js
const express = require('express');
const { requirePermission } = require('../middleware/permission.middleware');
const uploadService = require('../../modules/uploads/services/upload.service');
const path = require('path');

const router = express.Router();

/**
 * 📥 Generischer Datei-Zugriff
 * URL: /files/:tenant/:module/:entityId/:filename
 */
router.get('/:tenant/:module/:entityId/:filename',
  requirePermission('files.download'),
  async (req, res) => {
    try {
      const { tenant, module, entityId, filename } = req.params;

      // DB prüfen
      const uploads = await uploadService.getByEntity(req.pgClient, module, entityId);
      const fileEntry = uploads.find(u => u.filename === filename);

      if (!fileEntry) {
        return res.status(404).send('❌ Datei nicht gefunden (DB).');
      }

      // Absoluter Pfad aus DB
      const absPath = fileEntry.path;
      res.sendFile(path.resolve(absPath));
    } catch (err) {
      console.error('[File Serve] Fehler:', err);
      res.status(500).send('❌ Fehler beim Datei-Zugriff');
    }
  }
);

module.exports = router;
