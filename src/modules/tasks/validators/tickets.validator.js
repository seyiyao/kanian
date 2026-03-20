// 📁 src/modules/tasks/validators/tickets.validator.js
const Joi = require('joi');
const sanitizeHtml = require('sanitize-html');

const stripHtml = (value, helpers) => {
  if (typeof value === 'string') {
    return sanitizeHtml(value, { allowedTags: [], allowedAttributes: {} }); // Alles raus
  }
  return value;
};

exports.createTicketSchema = Joi.object({
  title: Joi.string().min(3).max(200).required(),
  location: Joi.string().max(200).allow('', null),  description: Joi.string().allow('').max(2000).custom(stripHtml, 'HTML stripping'),
  urgency: Joi.string()
  .valid('low', 'medium', 'high')
  .allow('', null),
  assignee_id: Joi.alternatives().try(
    Joi.string().guid({ version: ['uuidv1','uuidv2','uuidv3','uuidv4','uuidv5'] }),
    Joi.string().valid('unassigned'),
    Joi.allow(null, '')
  ),

  assignee_team_id: Joi.alternatives().try(
    Joi.string().guid({ version: ['uuidv1','uuidv2','uuidv3','uuidv4','uuidv5'] }),
    Joi.allow(null, '')
  ),

  due_date: Joi.date().allow(null, ''),
  tags: Joi.string().allow('', null),

  attachments: Joi.array().items(
    Joi.object({
      originalname: Joi.string().max(255).required(),
      mimetype: Joi.string()
        .valid(
          'image/jpeg',
          'image/png',
          'application/pdf',
          'text/plain'
        )
        .required()
        .messages({ 'any.only': '❌ Nur JPG, PNG, PDF oder TXT erlaubt.' }),
      size: Joi.number()
        .max(5 * 1024 * 1024) // 5 MB
        .required()
        .messages({ 'number.max': '❌ Datei zu groß (max. 5MB).' })
    })
  ).optional()
}).unknown(true);

exports.updateTicketStatusSchema = Joi.object({
  status: Joi.string()
    .valid('open', 'in_progress', 'ready_for_review', 'verified', 'closed')
    .required(),

  comment: Joi.string()
    .allow('', null)
    .max(2000)
}).unknown(true);



// 📁 src/modules/tasks/validators/tickets.validator.js
exports.createCommentSchema = Joi.object({
  ticket_id: Joi.alternatives().try(
    Joi.string().guid({ version: ['uuidv1','uuidv2','uuidv3','uuidv4','uuidv5'] }),
    Joi.string().pattern(/^T-\d{8}-\d+$/) // Ticketnummern wie T-20250826-453
  ).required(),

  comment: Joi.string().min(1).max(2000).custom(stripHtml, 'HTML stripping').required(),

  attachments: Joi.array().items(
    Joi.object({
      originalname: Joi.string().max(255).required(),
      mimetype: Joi.string()
        .valid('image/jpeg','image/png','application/pdf','text/plain')
        .required(),
      size: Joi.number().max(5 * 1024 * 1024).required()
    })
  ).optional()
}).unknown(true);

