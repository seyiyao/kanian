'use strict';

const Sentry = require('../../utils/sentry');

/**
 * 🔒 Sensible Felder maskieren
 */
function cloneWithoutSensitiveData(obj) {
  if (!obj || typeof obj !== 'object') return {};
  const sensitiveKeys = ['password', 'token', 'auth', 'authorization', 'secret'];

  return Object.fromEntries(
    Object.entries(obj).map(([key, val]) => [
      key,
      sensitiveKeys.includes(key.toLowerCase()) ? '****' : val
    ])
  );
}

/**
 * 🛡️ Fehlermeldung in PROD sanitisieren
 */
function sanitizeMessage(message) {
  if (!message) return 'Ein unerwarteter Fehler ist aufgetreten.';
  const blacklist = /(select|update|delete|insert|drop|create|password|token|secret|postgres|sql)/i;
  if (blacklist.test(message)) {
    return 'Ein interner Serverfehler ist aufgetreten.';
  }
  return message;
}

/**
 * 🌋 Globale Fehlerbehandlung (Domain-neutral)
 */
function globalErrorHandler(err, req, res, _next) {
  const status = err.status || 500;

  // Sentry optional
  try {
    Sentry.captureException(err, {
      extra: {
        method: req.method,
        url: req.originalUrl,
        body: cloneWithoutSensitiveData(req.body),
        query: req.query,
        headers: cloneWithoutSensitiveData(req.headers)
      }
    });
  } catch (sentryErr) {
    console.warn('[ErrorMiddleware] Sentry failed:', sentryErr.message);
  }

  
  const safeMessage =
    process.env.NODE_ENV === 'production'
      ? sanitizeMessage(err.message)
      : err.message;

  res.status(status).render('error', {
    layout: res.locals.layout || 'layout',
    title: 'Fehler',
    errorCode: status,
    errorTitle: 'Fehler',
    errorMessage: safeMessage,
    errorStack: process.env.NODE_ENV === 'development' ? err.stack : null
  });
}

module.exports = { globalErrorHandler };