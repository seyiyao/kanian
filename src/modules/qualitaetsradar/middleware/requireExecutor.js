'use strict';

module.exports = (req, res, next) => {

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
  /* Execution Rollen                                   */
  /* -------------------------------------------------- */

  if (
    b.role === 'qmb' ||
    b.role === 'expert' ||
    b.role === 'management'
  ) {

    return next();

  }

  /* -------------------------------------------------- */
  /* Zugriff verweigert                                 */
  /* -------------------------------------------------- */

  return res.status(403).render('error', {

    title: 'Zugriff verweigert',
    errorMessage: 'Keine Ausführungsrechte.',
    errorCode: 403

  });

};