exports.logClientAction = (req, res) => {
  try {
    if (!req.tenantUser) return res.status(204).send();
    const { action } = req.body || {};
    if (!action) return res.status(204).send(); // still & success

    console.log(`📊 Client-Aktion: ${action} (User: ${req.session.tenantUser.email})`);
    return res.status(204).send();
  } catch (err) {
    console.error('❌ tracking.controller Fehler:', err);
    return res.status(204).send(); // niemals 500 für Telemetrie
  }
};
