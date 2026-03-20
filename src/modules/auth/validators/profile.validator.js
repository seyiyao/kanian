// 📁 src/modules/auth/validators/profile.validator.js
const Joi = require('joi');

/**
 * 📝 Schema: Profil aktualisieren
 */
const profileUpdateSchema = Joi.object({
  name: Joi.string().min(3).max(100).required().messages({
    'string.empty': '❌ Name darf nicht leer sein.',
    'string.min': '❌ Name muss mindestens 3 Zeichen lang sein.',
    'string.max': '❌ Name darf maximal 100 Zeichen lang sein.'
  }),
  email: Joi.string()
    .email({ tlds: { allow: false } }) // auch .local / interne Domains erlauben
    .required()
    .messages({
      'string.empty': '❌ E-Mail darf nicht leer sein.',
      'string.email': '❌ Bitte eine gültige E-Mail-Adresse eingeben.'
    })
});

/**
 * 🔐 Schema: Passwort ändern
 */
const passwordChangeSchema = Joi.object({
  currentPassword: Joi.string().min(10).required().messages({
    'string.empty': '❌ Aktuelles Passwort darf nicht leer sein.',
    'string.min': '❌ Aktuelles Passwort muss mindestens 10 Zeichen lang sein.'
  }),
  newPassword: Joi.string()
    .min(10)
    .pattern(/[a-z]/).message('❌ Neues Passwort muss einen Kleinbuchstaben enthalten.')
    .pattern(/[A-Z]/).message('❌ Neues Passwort muss einen Großbuchstaben enthalten.')
    .pattern(/\d/).message('❌ Neues Passwort muss eine Zahl enthalten.')
    .pattern(/[^A-Za-z0-9]/).message('❌ Neues Passwort muss ein Sonderzeichen enthalten.')
    .required(),
  confirmNewPassword: Joi.any().valid(Joi.ref('newPassword')).required().messages({
    'any.only': '❌ Passwörter stimmen nicht überein.',
    'any.required': '❌ Passwort-Wiederholung darf nicht leer sein.'
  })
});

module.exports = {
  profileUpdateSchema,
  passwordChangeSchema
};
