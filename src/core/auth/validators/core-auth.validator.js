// 📁 src/core/admin/auth/validators/core-auth.validator.js
const { body } = require('express-validator');

exports.validateCoreLogin = [
  body('email')
    .trim()
    .isEmail()
    .withMessage('❌ Bitte eine gültige E-Mail eingeben.')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 8 })
    .withMessage('❌ Passwort muss mindestens 8 Zeichen lang sein.')
];
