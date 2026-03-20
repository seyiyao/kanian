'use strict';

module.exports = function themeScope(req, res, next) {

  const user = req.tenantUser || req.session?.tenantUser;

  if (!user) {
    return next();
  }

  const b = user?.begehungen;

  /* ----------------------------------------------------------
     System Rollen
  ---------------------------------------------------------- */

  const isSystem =
    user?.system_role === 'admin';

  const isGovernance =
    user?.permissions?.includes('begehungen.governance');

  const isQMB =
    b?.role === 'qmb';

  const isExpert =
    b?.role === 'expert';

  /* ----------------------------------------------------------
     Scope bestimmen
  ---------------------------------------------------------- */

  let themes = undefined;
  if (!isSystem && !isGovernance && !isQMB && isExpert) {

    if (
      Array.isArray(b?.themes) &&
      b.themes.length > 0
    ) {

      themes = b.themes;

    } else {

      return res.status(403).render('error', {
        title: 'Zugriff verweigert',
        errorMessage: 'Kein Fachbereich zugewiesen.',
        errorCode: 403
      });

    }

  }

  /* ----------------------------------------------------------
     Scope im Request speichern
  ---------------------------------------------------------- */

  req.themeScope = {
    themes
  };

  next();

};