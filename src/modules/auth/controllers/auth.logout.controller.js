const { logoutService } = require('../services/auth.logout.service');

console.log('✅ auth.logout.controller.js geladen...');

exports.logout = async (req, res) => {
  return logoutService(req, res);
};