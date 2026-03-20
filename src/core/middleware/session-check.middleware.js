// src/tenant/middleware/session-check.middleware.js
function requireSession(req, res, next) {
  console.log('🧩 [requireSession] Start');
  console.log('   Path:', req.originalUrl);
  console.log('   session.id:', req.sessionID);
  console.log('   session.user:', req.session?.user ? req.session.tenantUser.email : null);
  console.log('   session.coreUser:', req.session?.coreUser ? req.session.coreUser.email : null);

  const hasTenant = !!req.tenantUser;
  const hasCore   = !!req.session?.coreUser;

  if (hasTenant || hasCore) {
    console.log('✅ [requireSession] OK – User erkannt');
    return next();
  }

  console.warn('🚫 [requireSession] Keine Session erkannt, redirect ...');
  if (req.xhr || req.headers.accept?.includes('application/json') || req.path.startsWith('/api')) {
    return res.status(401).json({ error: 'Nicht eingeloggt' });
  }

  const url = req.originalUrl || '';
  const redirectTo = url.startsWith('/core-admin') || url.startsWith('/core-')
    ? '/login'
    : '/login';
  console.warn('   Redirect →', redirectTo);
  return res.redirect(redirectTo);
}

module.exports = { requireSession };
