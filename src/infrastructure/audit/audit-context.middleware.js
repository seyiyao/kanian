module.exports = async function auditContextMiddleware(req, res, next) {
  const client = req.pgClient;

  // 🛡️ Client prüfen
  if (!client || client._ending || client._connected === false) {
    console.warn('⚠️ Kein gültiger pgClient für Audit-Kontext.');
    return next();
  }

  try {
    const userId = req.session?.user?.id || '';
    const ip = req.ip || '';

    // ⚠️ Achtung: SET erlaubt KEINE Platzhalter ($1), daher direkt einfügen
    const sanitizedUserId = String(userId).replace(/'/g, '\'\'');
    const sanitizedIp = String(ip).replace(/'/g, '\'\'');

    await client.query(`SET app.current_user_id = '${sanitizedUserId}'`);
    await client.query(`SET app.ip = '${sanitizedIp}'`);

  } catch (err) {
    console.warn('⚠️ Audit-Kontext konnte nicht gesetzt werden:', err.message);
  }

  next();
};
