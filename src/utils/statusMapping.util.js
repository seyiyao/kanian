module.exports = {
  bestellung2ticket: {
    offen: 'open',
    bestellt: 'in_progress',
    geliefert: 'closed',
    storniert: 'cancelled'   // ✅ explizit unterscheiden
  },
  ticket2bestellung: {
    open: 'offen',
    in_progress: 'bestellt',
    closed: 'geliefert',
    cancelled: 'storniert'   // ✅ Mapping zurück
  }
};
