'use strict';

module.exports = (req, res, next) => {

  const user = req.tenantUser;
  const b = user?.begehungen;

  if (!user) {
    return res.sendStatus(401);
  }

  /* System Admin */

  if (user.system_role === 'admin') {
    return next();
  }

  /* Governance Permission */

  if (user.permissions?.includes('begehungen.governance')) {
    return next();
  }

  /* QMB */

  if (b?.role === 'qmb') {
    return next();
  }

  /* Management */

  if (b?.role === 'management') {
    return next();
  }

  /* Lead */

  if (b?.role === 'lead') {
    return next();
  }

  /* Expert → nur wenn Themes vorhanden */

  if (
    b?.role === 'expert' &&
    Array.isArray(b.themes) &&
    b.themes.length > 0
  ) {
    return next();
  }

  return res.status(403).render('error', {
    title: 'Zugriff verweigert',
    errorMessage: 'Kein Fachbereich zugewiesen.',
    errorCode: 403
  });

};