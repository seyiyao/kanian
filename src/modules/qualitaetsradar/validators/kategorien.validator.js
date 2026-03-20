const { Joi, withMessages } = require('@utils/validationHelper');

// ➕ Kategorie anlegen
exports.kategorieCreateSchema = Joi.object({
  titel: withMessages(
    Joi.string().min(2).max(255).required(),
    'Titel'
  ),

  theme: withMessages(
    Joi.string().min(2).required(),
    'Hauptthema'
  )
}).unknown(true);


// ✏️ Kategorie aktualisieren
exports.kategorieUpdateSchema = Joi.object({
  uuid: withMessages(Joi.string().uuid().required(), 'UUID'),
  titel: withMessages(Joi.string().min(2).max(255).required(), 'Neuer Titel')
}).unknown(true);

// 🗑️ Kategorie löschen / reaktivieren
exports.kategorieDeleteSchema = Joi.object({
  uuid: withMessages(Joi.string().uuid().required(), 'UUID')
}).unknown(true);
