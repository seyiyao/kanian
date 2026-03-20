// src/shared/middleware/flash-middleware.js
module.exports = (req, res, next) => {
  if (!req.flash) {
    return next();
  }

  // Nur wenn der Controller nicht selbst schon Messages übergibt
  res.locals.successMessages = res.locals.successMessages || req.flash('success');
  res.locals.errorMessages   = res.locals.errorMessages   || req.flash('error');
  res.locals.infoMessages    = res.locals.infoMessages    || req.flash('info');
  res.locals.warningMessages = res.locals.warningMessages || req.flash('warning');

  next();
};
