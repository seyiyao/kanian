// src/modules/admin/users/validators/admin-user.validator.js
const { body, param } = require('express-validator');

//
// 👤 Benutzer anlegen (SINGLE ROLE)
//
exports.validateCreateUser = [
  body('name')
    .trim()
    .isLength({ min: 3 })
    .withMessage('❌ Name muss mindestens 3 Zeichen lang sein.'),

  body('email')
    .trim()
    .isEmail()
    .withMessage('❌ Bitte eine gültige E-Mail-Adresse eingeben.')
    .normalizeEmail(),

  body('role_id')
    .isUUID()
    .withMessage('❌ Bitte genau eine gültige Rolle auswählen.')
];

//
// 🔄 Rolle ändern (SINGLE ROLE)
//
exports.validateChangeRole = [
  body('user_id')
    .isUUID()
    .withMessage('❌ Ungültige Benutzer-ID.'),

  body('new_role')
    .isUUID()
    .withMessage('❌ Ungültige Rollen-ID.')
];

//
// 🗑️ Benutzer löschen (Form)
//
exports.validateDeleteUser = [
  body('user_id')
    .isUUID()
    .withMessage('❌ Ungültige Benutzer-ID.')
];

//
// 🗑️ Benutzer löschen (API)
//
exports.validateDeleteUserAPI = [
  param('id')
    .isUUID()
    .withMessage('❌ Ungültige Benutzer-ID.')
];

//
// 🔐 Passwort zurücksetzen
//
exports.validateResetPassword = [
  body('user_id')
    .isUUID()
    .withMessage('❌ Ungültige Benutzer-ID.')
];
