const Joi = require('joi');

exports.createRoleSchema = Joi.object({
  name: Joi.string().min(3).max(50).required(),
  description: Joi.string().allow('').max(255)
});

exports.assignRoleSchema = Joi.object({
  userId: Joi.string().uuid().required(),
  roleId: Joi.string().uuid().required()
});
