'use strict';

const express = require('express');
const router = express.Router();

const coreAuthController =
require('../controllers/core-auth.controller');

const { coreLoginLimiter } =
require('../middleware/core-loginRateLimiter');


/* =====================================
   CORE LOGIN
===================================== */

router.get(
  '/login',
  coreAuthController.showLogin
);

router.post(
  '/login',
  coreLoginLimiter,
  coreAuthController.login
);


/* =====================================
   CORE LOGOUT
===================================== */

router.post(
  '/logout',
  coreAuthController.logout
);


module.exports = router;