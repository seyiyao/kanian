// src/modules/auth/validators/auth.validator.js
const { body } = require('express-validator');

// 🔐 Login Validierung
exports.validateLogin = [
  body('email')
    .trim()
    .isEmail()
    .withMessage('❌ Bitte eine gültige E-Mail-Adresse eingeben.')
    .normalizeEmail(),

  body('password')
    .isLength({ min: 8 })
    .withMessage('❌ Passwort muss mindestens 8 Zeichen lang sein.')
];

// 🆕 Registrierung
exports.validateRegister = [
  body('name')
    .trim()
    .isLength({ min: 3 })
    .withMessage('❌ Name muss mindestens 3 Zeichen haben.'),

  body('email')
    .trim()
    .isEmail()
    .withMessage('❌ Bitte eine gültige E-Mail-Adresse eingeben.')
    .normalizeEmail(),

  body('password')
    .isLength({ min: 10 })
    .withMessage('❌ Passwort muss mindestens 10 Zeichen lang sein.')
    .matches(/[a-z]/)
    .withMessage('❌ Passwort muss einen Kleinbuchstaben enthalten.')
    .matches(/[A-Z]/)
    .withMessage('❌ Passwort muss einen Großbuchstaben enthalten.')
    .matches(/\d/)
    .withMessage('❌ Passwort muss eine Zahl enthalten.')
    .matches(/[^A-Za-z0-9]/)
    .withMessage('❌ Passwort muss ein Sonderzeichen enthalten (z. B. @, #, !).')
];

// 🔁 Passwort-Zurücksetzen
exports.validatePasswordChange = [
  body('password')
    .isLength({ min: 10 })
    .withMessage('❌ Neues Passwort muss mindestens 10 Zeichen lang sein.')
    .matches(/[a-z]/)
    .withMessage('❌ Muss einen Kleinbuchstaben enthalten.')
    .matches(/[A-Z]/)
    .withMessage('❌ Muss einen Großbuchstaben enthalten.')
    .matches(/\d/)
    .withMessage('❌ Muss eine Zahl enthalten.')
    .matches(/[^A-Za-z0-9]/)
    .withMessage('❌ Muss ein Sonderzeichen enthalten.')
];
