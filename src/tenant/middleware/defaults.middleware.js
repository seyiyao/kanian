/**
 * 🌍 Default View Locals Middleware
 * Versorgt Views konsistent mit Core- oder Tenant-User – ohne Leakage.
 */
module.exports = function defaultViewLocals(req, res, next) {
  try {
    const url = req.originalUrl || req.baseUrl || req.url || '';
    const isCore = url.startsWith('/core-admin') || url.startsWith('/login') || url.startsWith('/core');

    // 👤 richtigen Nutzer ins Template geben
    const coreUser = req.session?.coreUser || null;
    const tenantUser = req.session?.user || null;
    res.locals.user = isCore ? coreUser : tenantUser;

    // 🧭 Tenant-Slug nur im Tenant-Bereich anzeigen
    res.locals.tenantSlug = isCore ? null : (req.tenantSlug || req.session?.tenant || null);

    // 🎨 Theme
    res.locals.themeClass = req.session?.theme === 'dark' ? 'dark-mode' : 'light-mode';

// 🔐 CSRF/Titel (Flash wird in flash-middleware gesetzt)  
  res.locals.cspNonce = res.locals.cspNonce || '';
    res.locals.title = res.locals.title || 'Kanian';
    res.locals.bodyClass = res.locals.bodyClass || '';

    if (process.env.NODE_ENV !== 'production') {
      console.log('🧩 [defaultViewLocals] →', {
        coreUser: coreUser ? coreUser.email : null,
        tenantUser: tenantUser ? tenantUser.email : null,
        isCore,
        tenantSlug: res.locals.tenantSlug,
        sessionKeys: req.session ? Object.keys(req.session) : [],
      });
    }

    return next();
  } catch (err) {
    console.error('❌ [defaultViewLocals] Fehler:', err.message);
    return next(err);
  }
};
