'use strict';
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/onboarding.controller');
const setupCtrl = require('../controllers/setup.controller');

// ✅ Setup-Verify-Route (öffentlicher Einstieg)
router.get('/setup/verify', setupCtrl.verifySetupLink);

// ✅ Onboarding-Routen
router.get('/onboarding/account', ctrl.stepAccount);
router.post('/onboarding/account', ctrl.createAccount);

router.get('/onboarding/finish', ctrl.stepFinish);

module.exports = router;
