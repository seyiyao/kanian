'use strict';

const flash = require('connect-flash');
const flashUtils = require('../../utils/flash');

function buildFlash() {
  return [
    flash(),

    // 💡 Hier: Flash-Nachrichten in res.locals bereitstellen
    (req, res, next) => {
      const types = ['success', 'error', 'info', 'warning'];
      types.forEach(type => {
        const msgs = req.flash(type);
        res.locals[`${type}Messages`] = Array.isArray(msgs) ? msgs : [];
      });
      next();
    },

    // Hilfsfunktionen für Controller
    (req, res, next) => {
      res.flashSuccess = msg => flashUtils.flashSuccess(req, msg);
      res.flashError = msg => flashUtils.flashError(req, msg);
      res.flashInfo = msg => flashUtils.flashInfo(req, msg);
      res.flashWarning = msg => flashUtils.flashWarning(req, msg);

      res.flashSuccessAndRedirect = (msg, url) =>
        flashUtils.flashSuccessAndRedirect(req, res, msg, url);
      res.flashErrorAndRedirect = (msg, url) =>
        flashUtils.flashErrorAndRedirect(req, res, msg, url);
      res.flashInfoAndRedirect = (msg, url) =>
        flashUtils.flashInfoAndRedirect(req, res, msg, url);
      res.flashWarningAndRedirect = (msg, url) =>
        flashUtils.flashWarningAndRedirect(req, res, msg, url);

      next();
    },
  ];
}

module.exports = { buildFlash };
