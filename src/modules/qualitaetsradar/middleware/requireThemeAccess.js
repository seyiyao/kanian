'use strict';

module.exports = (theme) => {

  return (req, res, next) => {

    const user = req.tenantUser;
    const b = user?.begehungen;

    /* -------------------------------------------------- */
    /* Kein Begehungszugriff                              */
    /* -------------------------------------------------- */

    if (!user || !b) {
      return res.status(403).render('error', {
        title: 'Zugriff verweigert',
        errorMessage: 'Kein Begehungszugriff konfiguriert.',
        errorCode: 403
      });
    }

    /* -------------------------------------------------- */
    /* QMB hat Vollzugriff                                */
    /* -------------------------------------------------- */

    if (b.role === 'qmb') {
      return next();
    }

    /* -------------------------------------------------- */
    /* Expert → Theme prüfen                              */
    /* -------------------------------------------------- */

    if (b.role === 'expert') {

      if (
        !Array.isArray(b.themes) ||
        !b.themes.includes(theme)
      ) {
        return res.status(403).render('error', {
          title: 'Zugriff verweigert',
          errorMessage: 'Kein Zugriff auf dieses Thema.',
          errorCode: 403
        });
      }

      return next();
    }

    /* -------------------------------------------------- */
    /* Alle anderen Rollen                                */
    /* -------------------------------------------------- */

    return res.status(403).render('error', {
      title: 'Zugriff verweigert',
      errorMessage: 'Unzureichende Begehungsrechte.',
      errorCode: 403
    });

  };

};