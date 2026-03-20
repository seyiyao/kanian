// src/modules/frontend/routes/tracking.routes.js
const express = require('express');
const router = express.Router();
const { isTenantAuthenticated, requirePermission } = require('@tenant/middleware/tenant-auth.middleware');
const trackingController = require('../controllers/tracking.controller');

// 🎯 Client-Aktionen protokollieren
router.post(
  '/log-client-action',
  (req, res, next) => {
    // Wenn kein User oder keine Session → still abbrechen
    if (!req.tenantUser) return res.status(204).send();
    next();
  },
  trackingController.logClientAction
);


module.exports = router;
