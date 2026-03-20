'use strict';
const csrf = require('csurf');

/**
 * Einheitliche, sichere CSRF-Middleware
 * - Token per Session
 * - Unterstützt multipart/form-data (Upload)
 * - Ignoriert API-/Socket-Routen
 * - Sauberes UX bei Fehlern (kein harter Crash)
 */
function buildCsrf() {

  const csrfProtection = csrf({
    cookie: false,

    value: (req) => {

      // 1️⃣ Standard POST (urlencoded/json)
      if (req.body && req.body._csrf) {
        return req.body._csrf;
      }

      // 2️⃣ Multipart (Multer)
      if (req.body && typeof req.body === 'object' && '_csrf' in req.body) {
        return req.body._csrf;
      }

      // 3️⃣ Header (AJAX / Fetch)
      if (req.headers['x-csrf-token']) {
        return req.headers['x-csrf-token'];
      }

      if (req.headers['csrf-token']) {
        return req.headers['csrf-token'];
      }

      return '';
    }
  });

  return [

    /**
     * 🔐 CSRF Protection Layer
     */
    (req, res, next) => {

      // ❗ Skip für API / Socket
      if (
        req.path.startsWith('/api/') ||
        req.path.startsWith('/socket.io')
      ) {
        return next();
      }

      // ❗ WICHTIG: Multipart global überspringen
      // → wird route-spezifisch geprüft
      if (
        req.headers['content-type'] &&
        req.headers['content-type'].includes('multipart/form-data')
      ) {
        return next();
      }

      try {

        csrfProtection(req, res, (err) => {

          if (err && err.code === 'EBADCSRFTOKEN') {

            console.warn('⚠️ CSRF Fehler:', {
              url: req.originalUrl,
              method: req.method,
              user: req.session?.tenantUser?.id || null
            });

            // 🟢 UX: sauber zurück statt Fehlerseite
            const back = req.headers.referer || '/dashboard';

            if (req.flash) {
              req.flash(
                'error',
                '⚠️ Sitzung abgelaufen. Bitte Seite neu laden und erneut versuchen.'
              );
            }

            return res.redirect(back);
          }

          next();
        });

      } catch (err) {
        next(err);
      }
    },

    /**
     * 🧩 Token an Views übergeben
     */
    (req, res, next) => {

      if (typeof req.csrfToken === 'function') {
        try {
          res.locals.csrfToken = req.csrfToken();
        } catch {
          res.locals.csrfToken = '';
        }
      }

      next();
    }
  ];
}

module.exports = { buildCsrf };