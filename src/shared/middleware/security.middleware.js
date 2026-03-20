'use strict';

const crypto = require('crypto');
const helmet = require('helmet');

/**
 * Globale Security-Middleware
 * - Erstellt Nonce für jede Response (res.locals.cspNonce)
 * - Fügt strikte CSP-Header hinzu
 * - Ergänzt sichere Header (XSS-, Referrer-, Frame-, DNS-Schutz)
 */
function securityMiddleware(app) {
  // 🧩 1. CSP Nonce generieren (für jede Response individuell)
  app.use((req, res, next) => {
    res.locals.cspNonce = crypto.randomBytes(16).toString('base64');
    next();
  });

  // 🧩 2. Helmet aktivieren mit Content Security Policy
  app.use(
    helmet({
      crossOriginEmbedderPolicy: false,
      crossOriginOpenerPolicy: { policy: 'same-origin' },
      crossOriginResourcePolicy: { policy: 'same-origin' },
      referrerPolicy: { policy: 'no-referrer' },
      frameguard: { action: 'sameorigin' },
      xssFilter: true,
      hidePoweredBy: true,
      contentSecurityPolicy: {
        useDefaults: true,
        directives: {
          defaultSrc: ['\'self\''],
          connectSrc: [
            '\'self\'',
            'wss://localhost:*',
            'ws://localhost:*',
            'https://cdn.jsdelivr.net',
            'https://unpkg.com'
          ],
          scriptSrc: [
            '\'self\'',
            (req, res) => `'nonce-${res.locals.cspNonce}'`,
            'https://cdnjs.cloudflare.com',
            'https://cdn.jsdelivr.net',
            'https://unpkg.com'
          ],
          scriptSrcAttr: ['\'self\'', '\'unsafe-inline\''],
          styleSrc: [
            '\'self\'',
            '\'unsafe-inline\'',
            'https://fonts.googleapis.com'
          ],
          fontSrc: ['\'self\'', 'https://fonts.gstatic.com'],
          imgSrc: ['\'self\'', 'data:', 'https://*'],
          objectSrc: ['\'none\''],
          frameSrc: ['\'self\''],
        },
      },
    })
  );

  // 🧩 3. Zusätzliche Security Header
  app.use((req, res, next) => {
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Permissions-Policy', 'geolocation=(), microphone=()');
    next();
  });
}

module.exports = { securityMiddleware };
