// 📁 src/tenant/middleware/id-validator.middleware.js
const { query, param } = require('express-validator');

/**
 * 🔹 UUID-Validator (Standard für neue Entitäten)
 */
exports.validateUUIDParam = (paramName = 'id') => [
  param(paramName)
    .notEmpty().withMessage(`❌ ${paramName} fehlt.`)
    .isUUID().withMessage(`❌ Ungültige UUID: ${paramName}`)
];

exports.validateUUIDQuery = (paramName = 'id') => [
  query(paramName)
    .notEmpty().withMessage(`❌ ${paramName} fehlt.`)
    .isUUID().withMessage(`❌ Ungültige UUID: ${paramName}`)
];

/**
 * 🔹 Numerische ID-Validatoren (nur für Legacy/Fremd-APIs)
 */
exports.validateNumericIdParam = (paramName = 'id') => [
  param(paramName)
    .notEmpty().withMessage(`❌ ${paramName} fehlt.`)
    .isInt({ min: 1 }).withMessage(`❌ Ungültige ID: ${paramName}`)
];

exports.validateNumericIdQuery = (paramName = 'id') => [
  query(paramName)
    .notEmpty().withMessage(`❌ ${paramName} fehlt.`)
    .isInt({ min: 1 }).withMessage(`❌ Ungültige ID: ${paramName}`)
];
