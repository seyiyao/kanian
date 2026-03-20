'use strict';

const express = require('express');
const router = express.Router();

const { isTenantAuthenticated } =
  require('@tenant/middleware/tenant-auth.middleware');

const profileCtrl =
  require('../controllers/profile.controller');

const { validateBody } =
  require('@shared/middleware/joi-validator.middleware');

const {
  profileUpdateSchema,
  passwordChangeSchema
} = require('../validators/profile.validator');

/* ─────────────────────────────────────────────
   👤 Profil
──────────────────────────────────────────── */

// 📄 Profil anzeigen
router.get(
  '/profil',
  isTenantAuthenticated,
  profileCtrl.showProfile
);

// 📝 Profil aktualisieren
router.post(
  '/profil/update',
  isTenantAuthenticated,
  validateBody(profileUpdateSchema),
  profileCtrl.updateProfile
);

// 🔐 Passwort ändern
router.post(
  '/profil/password',
  isTenantAuthenticated,
  validateBody(passwordChangeSchema),
  profileCtrl.changePassword
);

module.exports = router;