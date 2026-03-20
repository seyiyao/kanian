// 📁 src/shared/middleware/validation.middleware.js
const { validationResult } = require('express-validator');

/**
 * 🔹 JSON-Response für APIs (strukturierter Output)
 */
function validateRequest(req, res, next) {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();

  return res.status(400).json({
    success: false,
    errors: errors.array().map(err => ({
      type: 'validation',
      field: err.param,
      message: err.msg
    }))
  });
}

/**
 * 🔹 Kompakte JSON-Variante (z. B. Microservices)
 */
function apiValidateRequest(req, res, next) {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();

  return res.status(400).json({
    success: false,
    errors: errors.array()
  });
}

/**
 * 🔹 Für klassische Formulare (Redirect + Flash-Message)
 */
function handleValidation(redirectPath) {
  return (req, res, next) => {
    const errors = validationResult(req);
    if (errors.isEmpty()) return next();

    // Nur erste Fehlermeldung oder alle zusammen
    const message = errors.array().map(err => err.msg).join(' ');
    req.flash('error', message || '❌ Ungültige Eingabe');
    res.redirect(redirectPath);
  };
}

module.exports = {
  validateRequest,
  apiValidateRequest,
  handleValidation
};
