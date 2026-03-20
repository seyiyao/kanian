const ALLOWED_TYPES = ['success', 'error', 'info', 'warning'];

function createFlashFunction(type) {
  if (!ALLOWED_TYPES.includes(type)) {
    throw new Error(`Ungültiger Flash-Typ: ${type}`);
  }

  return function (req, message) {
    if (!req || typeof req.flash !== 'function') return;

    if (!message) return;

    const messages = Array.isArray(message) ? message : [message];

    messages.forEach(msg => {
      req.flash(type, msg);
    });
  };
}

function flashAndRedirect(req, res, type, message, redirectUrl) {
  const flash = createFlashFunction(type);
  flash(req, message);

  if (req.session?.save) {
    req.session.save(() => res.redirect(redirectUrl));
  } else {
    res.redirect(redirectUrl);
  }
}

module.exports = {
  flashSuccess: createFlashFunction('success'),
  flashError: createFlashFunction('error'),
  flashInfo: createFlashFunction('info'),
  flashWarning: createFlashFunction('warning'),

  flashAndRedirect,
  flashSuccessAndRedirect: (req, res, msg, url) =>
    flashAndRedirect(req, res, 'success', msg, url),
  flashErrorAndRedirect: (req, res, msg, url) =>
    flashAndRedirect(req, res, 'error', msg, url),
  flashInfoAndRedirect: (req, res, msg, url) =>
    flashAndRedirect(req, res, 'info', msg, url),
  flashWarningAndRedirect: (req, res, msg, url) =>
    flashAndRedirect(req, res, 'warning', msg, url),
};