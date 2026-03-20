'use strict';

/* ─────────────────────────────────────────────
   🔐 Core-Authentifizierung (Plattform)
──────────────────────────────────────────── */
function isCoreAuthenticated(req, res, next) {
  const user = req.session?.coreUser;

  // Login / Logout / Ping nicht schützen
  const path = req.path.toLowerCase();
  if (
    path === '/core/login' ||
    path === '/core/logout' ||
    path === '/core/ping'
  ) {
    return next();
  }

  if (!user) {
    return res.redirect('/core/login');
  }

  return next();
}

/* ─────────────────────────────────────────────
   🔒 Core-Rollenprüfung
──────────────────────────────────────────── */
function requireCoreRole(allowedRoles = []) {
  return (req, res, next) => {
    const user = req.session?.coreUser;

    if (!user) {
      return res.redirect('/core/login');
    }

    if (allowedRoles.includes(user.role)) {
      return next();
    }

    return res.status(403).render('error', {
      layout: 'core-layout',
      title: 'Zugriff verweigert',
      errorMessage: 'Keine ausreichende Core-Berechtigung.'
    });
  };
}

module.exports = {
  isCoreAuthenticated,
  requireCoreRole
};