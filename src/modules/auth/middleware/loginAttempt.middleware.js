'use strict';

const rateLimit = require('express-rate-limit');
const { audit } = require('@infrastructure/audit/audit.service');

const MODULE = 'Auth';
const EVENT_TYPE = 'AUTH_SECURITY';

/**
 * Login Rate Limiter (Tenant-aware)
 */

const loginRateLimiter = rateLimit({

  windowMs: 15 * 60 * 1000,
  max: 10,

  standardHeaders: true,
  legacyHeaders: false,

  keyGenerator: (req) => {

    const slug =
      req.tenantSlug ||
      (req.hostname && req.hostname.includes('.')
        ? req.hostname.split('.')[0]
        : 'unknown');

    const ip =
      req.headers['x-forwarded-for']?.split(',')[0] ||
      req.ip ||
      'unknown';

    return `${slug}-${ip}`;

  },

  handler: async (req, res) => {

    const ip =
      req.headers['x-forwarded-for']?.split(',')[0] ||
      req.ip ||
      'unknown';

    const email =
      typeof req.body?.email === 'string'
        ? req.body.email.toLowerCase()
        : '[unknown]';

    const tenantSlug = req.tenantSlug || 'unknown';

    try {

      await audit(
        null,
        null,
        tenantSlug,
        'LOGIN_RATE_LIMIT_EXCEEDED',
        `RateLimit überschritten für ${email}`,
        {
          event_type: EVENT_TYPE,
          ip,
          metadata: { email }
        },
        req.originalUrl,
        MODULE
      );

    } catch (err) {

      console.error('Audit Fehler (RateLimit):', err.message);

    }

    if (res.headersSent) return;

    if (req.accepts('json')) {

      return res.status(429).json({
        success: false,
        error: 'Zu viele Login-Versuche. Bitte später erneut versuchen.'
      });

    }

    req.flash(
      'error',
      'Zu viele Login-Versuche. Bitte warte 15 Minuten.'
    );

    return res.redirect('/auth/login');

  }

});

module.exports = { loginRateLimiter };