const express = require('express');
const router = express.Router();
const controller = require('../controllers/publicForm.controller');

// ❌ KEINE Auth-Middleware
// ❌ KEINE Begehungs-Guards

router.get('/form/:token', controller.renderPublicForm);
router.post('/form/:token/submit', controller.submitPublicForm);

module.exports = router;
