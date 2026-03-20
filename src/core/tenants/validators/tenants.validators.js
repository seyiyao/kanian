// 📂 src/core/admin/tenants/validators/tenants.validators.js
const Joi = require('joi');

// ➕ Tenant anlegen
const createTenantSchema = Joi.object({
  name: Joi.string().trim().min(2).max(255).required(),
  slug: Joi.string()
    .pattern(/^[a-z0-9._-]+$/)
    .min(3)
    .max(50)
    .required()
    .messages({
      'string.pattern.base':
        'Slug darf nur Kleinbuchstaben, Zahlen, Punkt, Unterstrich oder Bindestrich enthalten.'
    }),
  address: Joi.string().trim().allow('', null),
  contact_email: Joi.string().email().allow('', null),
  plan: Joi.string().valid('standard', 'premium', 'enterprise').default('standard'),
  max_users: Joi.number().integer().min(1).default(50)
});

// ✏️ Tenant aktualisieren
const updateTenantSchema = Joi.object({
  id: Joi.string().guid({ version: ['uuidv4'] }).required(),
  name: Joi.string().trim().min(2).max(255).required(),
  address: Joi.string().trim().allow('', null),
  contact_email: Joi.string().email().allow('', null),
  plan: Joi.string().valid('standard', 'premium', 'enterprise'),
  max_users: Joi.number().integer().min(1)
});

// 🔄 Aktivieren/Deaktivieren
const toggleTenantSchema = Joi.object({
  id: Joi.string().guid({ version: ['uuidv4'] }).required(),
  isActive: Joi.boolean().required()
});

module.exports = {
  createTenantSchema,
  updateTenantSchema,
  toggleTenantSchema
};
