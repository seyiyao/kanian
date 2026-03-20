// 📁 core/utils/validationHelper.js
const Joi = require('joi');

const errorPrefix = '❌';

function withMessages(schema, fieldLabel) {
  return schema.messages({
    'string.empty': `${errorPrefix} ${fieldLabel} darf nicht leer sein.`,
    'any.required': `${errorPrefix} ${fieldLabel} ist erforderlich.`,
    'string.min': `${errorPrefix} ${fieldLabel} ist zu kurz.`,
    'string.max': `${errorPrefix} ${fieldLabel} ist zu lang.`,
    'string.guid': `${errorPrefix} ${fieldLabel} muss eine gültige UUID sein.`,
    'number.base': `${errorPrefix} ${fieldLabel} muss eine Zahl sein.`,
    'number.min': `${errorPrefix} ${fieldLabel} ist zu klein.`,
    'any.only': `${errorPrefix} ${fieldLabel} ist ungültig.`,
    'any.invalid': `${errorPrefix} ${fieldLabel} ist ungültig.`
  });
}

module.exports = { Joi, withMessages };
