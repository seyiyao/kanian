'use strict';

/**
 * 🧩 csrf-debug.middleware.js
 * Debug-Middleware zur Anzeige der aktuellen CSRF-Daten im Development-Modus.
 * Gibt Header, Body, Query, Cookies und res.locals.csrfToken aus.
 */

module.exports = function csrfDebugMiddleware(req, res, next) {
  // Nur im Development-Mode aktiv
  if (process.env.NODE_ENV !== 'development') return next();

  // Auslesen aller möglichen Token-Quellen
  const cookies = req.cookies || {};
  const csrfCookie = cookies['_csrf'] || '❌ Kein _csrf Cookie';

  const csrfHeader =
    req.headers['csrf-token'] ||
    req.headers['x-csrf-token'] ||
    '❌ Kein CSRF Header';

  const csrfBody = req.body?._csrf || '❌ Kein _csrf im Body';
  const csrfQuery = req.query?._csrf || '❌ Kein _csrf in Query';
  const csrfLocal =
    res.locals?.csrfToken ||
    (typeof req.csrfToken === 'function' ? req.csrfToken() : '❌ Kein csrfToken in res.locals');

  console.log('──────────────────────────────');
  console.log('🛡️  CSRF DEBUG');
  console.table({
    Methode: req.method,
    URL: req.originalUrl,
    'Cookie': csrfCookie,
    'Header': csrfHeader,
    'Body': csrfBody,
    'Query': csrfQuery,
    'res.locals.csrfToken': csrfLocal
  });
  console.log('──────────────────────────────');

  next();
};
