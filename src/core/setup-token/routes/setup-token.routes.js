const express = require('express');
const router = express.Router();
const controller = require('../controllers/setup-token.controller');
const { requireCoreRole } = require('@core/middleware/core-auth.middleware');

// 🔒 Nur Owner oder Superadmin
router.use(requireCoreRole(['owner', 'superadmin']));

// Übersicht
router.get('/', controller.showTokenCenter);

// Neues Token erstellen
router.post('/create', controller.createToken);

// Einzelnes Token widerrufen
router.post('/revoke/:id', controller.revokeToken);

// Cleanup
router.post('/cleanup', controller.cleanupTokens);

module.exports = router;