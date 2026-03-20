'use strict';

const { getEffectiveTenantSlug } = require('@utils/tenant.utils');

exports.showLoginForm = async (req, res, next) => {
  if (res.headersSent) return;

  try {
    const slug = getEffectiveTenantSlug(req);

    const csrfToken =
      typeof req.csrfToken === 'function'
        ? req.csrfToken()
        : '';

    return res.render('login', {
      layout: 'layout',
      title: 'Login – Kanian',
      bodyClass: 'auth-page',
      user: null,
      csrfToken,
      superadminSetupAllowed: false,
      tenantSlug: slug || null,
      successMessages: req.flash ? req.flash('success') : [],
      errorMessages: req.flash ? req.flash('error') : [],
      infoMessages: req.flash ? req.flash('info') : [],
      warningMessages: req.flash ? req.flash('warning') : []
    });
  } catch (err) {
    return next(err);
  }
};