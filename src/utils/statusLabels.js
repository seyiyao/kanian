// src/utils/statusLabels.js
module.exports = {
  qmh: {
    draft: '📝 Entwurf',
    review: '🔍 In Prüfung',
    approved: '✅ Genehmigt',
    published: '🌍 Veröffentlicht',
    archived: '📦 Archiviert'
  },
  bestellung2ticket: {
    offen: 'open',
    bestellt: 'in_progress',
    geliefert: 'closed',
    storniert: 'cancelled'
  },
  ticket2bestellung: {
    open: 'offen',
    in_progress: 'bestellt',
    closed: 'geliefert',
    cancelled: 'storniert'
  }
};
module.exports.resolveQmh = (status) => module.exports.qmh[status] || status;