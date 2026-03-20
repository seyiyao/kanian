const { Joi } = require('@utils/validationHelper');
const sanitizeHtml = require('sanitize-html');

// 🔧 Nettoyage texte
function cleanString(value, helpers) {
  if (typeof value !== 'string') return value;
  return sanitizeHtml(value.trim(), {
    allowedTags: [],
    allowedAttributes: {}
  });
}

// 🔸 Une réponse individuelle
const antwortSchema = Joi.object({
  frage_id: Joi.string().uuid().required(),

  antwort: Joi.alternatives().try(
    Joi.string().allow('', null),
    Joi.array().items(Joi.string().allow('', null)).single().allow(null)
  ).optional(),

  kommentar: Joi.string()
    .allow('', null)
    .custom(cleanString, 'sanitize kommentar')
});

// 🔸 Antworten: tableau OU objet indexé
const antwortenArraySchema =
  Joi.array().items(antwortSchema).min(1);

const antwortenObjectSchema =
  Joi.object().pattern(/^\d+$/, antwortSchema).min(1);

// ✅ VALIDATION SUBMISSION (FORM USER)
const validateChecklistSubmission = Joi.object({
  session_id: Joi.string().uuid().required(), // ✅ autorisé
  pruefbereich_id: Joi.string().uuid().required(), // ✅ autorisé (ignoré)

  antworten: Joi.alternatives()
    .try(antwortenArraySchema, antwortenObjectSchema)
    .required(),

  _csrf: Joi.string().required()
}).options({ allowUnknown: false });

// (optionnel) autres validators plus tard
module.exports = {
  validateChecklistSubmission
};
