'use strict';

/**
 * Begehungen-Governance Middleware
 * Erwartet: req.tenantUser
 */

module.exports.requireQMB = (req, res, next) => {

  const user = req.tenantUser;
  const b = user?.begehungen;

  if (!user || !b || b.role !== 'qmb') {

    return res.status(403).render('error', {
      title: 'Zugriff verweigert',
      errorMessage: 'Nur der QMB darf diesen Bereich verwalten.',
      errorCode: 403
    });

  }

  return next();

};


module.exports.requireExpert = (req, res, next) => {

  const user = req.tenantUser;
  const b = user?.begehungen;

  if (!user || !b) {

    return res.status(403).render('error', {
      title: 'Zugriff verweigert',
      errorMessage: 'Kein Zugriff auf diesen Begehungsbereich.',
      errorCode: 403
    });

  }

  if (
    b.role === 'expert' ||
    b.role === 'qmb'
  ) {
    return next();
  }

  return res.status(403).render('error', {
    title: 'Zugriff verweigert',
    errorMessage: 'Kein Zugriff auf diesen Begehungsbereich.',
    errorCode: 403
  });

};