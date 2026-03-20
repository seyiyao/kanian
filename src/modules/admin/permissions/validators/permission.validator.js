// src/modules/admin/permissions/validators/permission.validator.js
const Joi = require('joi');

const createPermissionSchema = Joi.object({
  key: Joi.string()
    .regex(/^[a-z0-9_.-]+$/)
    .max(100)
    .required()
    .messages({
      'string.pattern.base': '❌ Key darf nur Kleinbuchstaben, Zahlen, Punkt, Bindestrich enthalten.',
      'any.required': '❌ Key ist erforderlich.'
    }),
  label: Joi.string().max(255).required().messages({
    'any.required': '❌ Label ist erforderlich.'
  })
});

module.exports = { createPermissionSchema };
