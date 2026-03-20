module.exports = {
  // CRUD de base
  ...require('./fragen.model'),

  // lectures avancées
  ...require('./fragen.read.model'),

  // lectures spezialisiert
  ...require('./fragen.by-pruefbereich.read'),

  // écritures / versioning
  ...require('./fragen.write.model'),

  // helpers
  ...require('./fragen.helpers'),

  // versioning explicite
  ...require('./fragen.versioning')
};