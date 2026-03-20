'use strict';

function safeRedirect(req, res, next, path) {

  if (res.headersSent) return;

  try {
    return res.redirect(path);
  } catch (e) {
    console.error('[login] redirect error:', e);
    return next(e);
  }

}

function safeFlashAndRedirect(req, res, next, type, msg, path) {

  if (res.headersSent) return;

  try {

    if (typeof req.flash === 'function') {
      req.flash(type, msg);
    }

    if (!req.session) {
      return res.redirect(path);
    }

    return req.session.save((err) => {

      if (err) {
        console.error('[login] session save error:', err);
        return next(err);
      }

      if (res.headersSent) return;

      return res.redirect(path);

    });

  } catch (e) {

    console.error('[login] flash redirect error:', e);

    return next(e);

  }

}

function safeSessionSave(req, res, next, cb) {

  if (!req.session) {
    const err = new Error('Session ist nicht initialisiert.');
    err.status = 500;
    return next(err);
  }

  try {

    return req.session.save((err) => {

      if (err) {
        console.error('[login] session save error:', err);
        return next(err);
      }

      if (res.headersSent) return;

      try {
        return cb();
      } catch (cbErr) {
        return next(cbErr);
      }

    });

  } catch (err) {
    return next(err);
  }

}

module.exports = {
  safeRedirect,
  safeFlashAndRedirect,
  safeSessionSave
};