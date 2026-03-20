const express = require('express');
const router = express.Router();
const setupController = require('../controllers/setup.controller');
const { validateBody } = require('@shared/middleware/joi-validator.middleware');
const { registerSchema } = require('../validators/auth.validator');
const { apiLimiter } = require('@shared/middleware/rate-limit.middleware');

// 📥 Setup GET (mit Token)
router.get('/setup', apiLimiter, setupController.showSetupFormWithToken);

// 🛠️ Setup POST (Token + Joi + Limiter)
router.post(
  '/setup',
  apiLimiter,
  validateBody(registerSchema),
  setupController.processSetupWithToken
);

module.exports = router;
