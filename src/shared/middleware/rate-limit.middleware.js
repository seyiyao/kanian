// src/tenant/middleware/rate-limit.middleware.js
const rateLimit = require('express-rate-limit');

// 🔐 Login Rate Limiter
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 Minuten
  max: 5, // Maximal 5 Login-Versuche in 15 Minuten
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: '❌ Zu viele Anmeldeversuche, bitte später erneut versuchen.'
  }
});

// 🌐 Allgemeiner API Rate Limiter
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: '❌ Zu viele Anfragen, bitte später erneut versuchen.'
  }
});

// ✅ Jetzt beide exportieren
module.exports = {
  loginLimiter,
  apiLimiter
};
