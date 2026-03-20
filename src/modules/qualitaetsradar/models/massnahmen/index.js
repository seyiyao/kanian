module.exports = {

  // ✍️ WRITE
  createMassnahme: require('./createMassnahme'), // ✅ FIX
  addBestaetigung: require('./addBestaetigung'),
  updateStatus: require('./updateStatus'),
  addIgnore: require('./addIgnore'),

  // 🔎 READ
  getById: require('./getById'),
  getAll: require('./getAll'),
  getGroupedVorschlaege: require('./getGroupedVorschlaege'),
  getBestaetigungen: require('./getBestaetigungen'),
  findSimilarMassnahmen: require('./findSimilarMassnahmen'),

  // 📊 STATS
  ...require('./massnahmen.stats.model')
};