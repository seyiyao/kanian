// 📁 src/modules/auth/controllers/auth.login.controller.js

'use strict';

const { loginService } = require('../services/auth.login.service');

console.log('✅ auth.login.controller.js geladen...');

exports.login = async (req, res, next) => {
  return loginService(req, res, next);
};