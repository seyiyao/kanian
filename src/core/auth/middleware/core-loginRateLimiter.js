const rateLimit = require('express-rate-limit');

const coreLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false
});

module.exports = { coreLoginLimiter };
