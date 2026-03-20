function requireSession(req, res, next) {

  console.log('🧩 [requireSession] Start');
  console.log('   Path:', req.originalUrl);
  console.log('   session.id:', req.sessionID);
  console.log('   tenantUser:', req.session?.tenantUser?.email || null);
  console.log('   coreUser:', req.session?.coreUser?.email || null);

  const hasTenant = !!req.session?.tenantUser;
  const hasCore   = !!req.session?.coreUser;

  if (hasTenant || hasCore) {
    console.log('✅ [requireSession] OK – User erkannt');
    return next();
  }

  console.warn('🚫 [requireSession] Keine Session erkannt');

  if (req.xhr || req.headers.accept?.includes('application/json') || req.path.startsWith('/api')) {
    return res.status(401).json({ error: 'Nicht eingeloggt' });
  }

  return res.redirect('/auth/login');
}

module.exports = { requireSession };