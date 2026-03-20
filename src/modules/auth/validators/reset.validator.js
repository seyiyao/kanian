// 📁 src/modules/auth/validators/reset.validator.js
const Joi = require('joi');

const requestResetSchema = Joi.object({
  email: Joi.string()
    .email({ tlds: { allow: false } })
    .required()
    .messages({
      'string.email': '❌ Ungültige E-Mail-Adresse',
      'any.required': '❌ E-Mail ist erforderlich'
    })
});

const resetTokenSchema = Joi.object({
  password: Joi.string().min(8).required().messages({
    'string.min': '❌ Passwort muss mindestens 8 Zeichen lang sein',
    'any.required': '❌ Neues Passwort ist erforderlich'
  }),
  confirm: Joi.any().valid(Joi.ref('password')).required().messages({
    'any.only': '❌ Passwörter stimmen nicht überein',
    'any.required': '❌ Passwortbestätigung fehlt'
  })
});

module.exports = {
  requestResetSchema,
  resetTokenSchema
};
