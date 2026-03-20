// src/utils/sentry.js
const Sentry = require('@sentry/node');

const dsn = process.env.SENTRY_DSN;

if (dsn && dsn.includes('ingest.sentry.io')) {
  const isProduction = process.env.NODE_ENV === 'production';

  Sentry.init({
    dsn,
    environment: isProduction ? 'production' : 'development',
    enabled: isProduction,
    tracesSampleRate: isProduction ? 1.0 : 0.0
  });
} else {
  console.warn('⚠️ Sentry DSN nicht gesetzt oder ungültig – Sentry deaktiviert.');
}

module.exports = Sentry; // ✅ Das ist wichtig!
