'use strict';

/**
 * Author Guard (KANIAN Governance 1.1)
 *
 * 🔐 NUR QMB darf schreiben
 *
 * ✔ QMB → erlaubt
 * ❌ Expert → verboten
 * ❌ Management → verboten
 * ❌ Employee → verboten
 */

module.exports = (req, res, next) => {

  const user = req.tenantUser;
  const b = user?.begehungen;

  /* -------------------------------------------------- */
  /* Kein Kontext                                       */
  /* -------------------------------------------------- */

  if (!user || !b) {

    return res.status(403).render('error', {
      title: 'Zugriff verweigert',
      errorMessage: 'Kein Begehungszugriff konfiguriert.',
      errorCode: 403
    });

  }

  /* -------------------------------------------------- */
  /* ✅ NUR QMB DARF SCHREIBEN                          */
  /* -------------------------------------------------- */

  if (b.role === 'qmb') {
    return next();
  }

  /* -------------------------------------------------- */
  /* ❌ ALLE ANDEREN BLOCKEN                            */
  /* -------------------------------------------------- */

  return res.status(403).render('error', {
    title: 'Zugriff verweigert',
    errorMessage: 'Nur QMB darf Inhalte verwalten.',
    errorCode: 403
  });

};