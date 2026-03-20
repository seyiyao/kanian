const { Joi, withMessages } = require('@utils/validationHelper');

exports.fragenCreateSchema = Joi.object({

  // 🔹 Fragen (mehrere)
  frage: withMessages(
    Joi.array()
      .items(Joi.string().min(3).max(500).required())
      .min(1)
      .required(),
    'Fragen'
  ),

  // 🔹 Beschreibung optional
  beschreibung: Joi.array()
    .items(Joi.string().allow('', null))
    .optional(),

  // 🔹 System AnswerSets
  answer_set_key: withMessages(
    Joi.array()
      .items(Joi.string().min(1).required())
      .min(1)
      .required(),
    'Antwortset'
  ),

  // 🔹 Pflichtfeld
  pflichtfeld: Joi.array()
    .items(
      Joi.alternatives().try(
        Joi.boolean(),
        Joi.string().valid('1', 'on', 'true', 'false')
      )
    )
    .optional(),

  // 🔥 EIN Prüfbereich (Domain korrekt)
  pruefbereich_id: withMessages(
    Joi.string().uuid().required(),
    'Pruefbereich'
  ),

  negativ_bis: Joi.array()
    .items(Joi.number().integer().min(0).allow(null))
    .optional(),

  _csrf: Joi.any()

}).options({ allowUnknown: false });