'use strict';

const { management } = require('@qualitaetsradar-models');

const fragenModel = management.fragen;
const pruefbereicheModel = management.pruefbereiche;

module.exports = async (req, res, next) => {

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
  /* QMB darf alles                                     */
  /* -------------------------------------------------- */

  if (b.role === 'qmb') {
    return next();
  }

  try {

    const frageId = req.params.uuid;

    /* -------------------------------------------------- */
    /* Parameter prüfen                                   */
    /* -------------------------------------------------- */

    if (!frageId) {
      return res.status(400).render('error', {
        title: 'Fehlende Angabe',
        errorMessage: 'Frage-ID fehlt.',
        errorCode: 400
      });
    }

    /* -------------------------------------------------- */
    /* Frage laden                                        */
    /* -------------------------------------------------- */

    const frage =
      await fragenModel.getById(req.pgClient, frageId);

    if (!frage) {
      return res.status(404).render('error', {
        title: 'Nicht gefunden',
        errorMessage: 'Frage nicht gefunden.',
        errorCode: 404
      });
    }

    /* -------------------------------------------------- */
    /* Prüfbereich laden                                  */
    /* -------------------------------------------------- */

    const pruefbereich =
      await pruefbereicheModel.getById(
        req.pgClient,
        frage.pruefbereich_id
      );

    if (!pruefbereich) {
      return res.status(404).render('error', {
        title: 'Nicht gefunden',
        errorMessage: 'Prüfbereich nicht gefunden.',
        errorCode: 404
      });
    }

    /* -------------------------------------------------- */
    /* Theme Zugriff prüfen                               */
    /* -------------------------------------------------- */

    if (
      !Array.isArray(b.themes) ||
      !b.themes.includes(pruefbereich.theme)
    ) {
      return res.status(403).render('error', {
        title: 'Zugriff verweigert',
        errorMessage: 'Kein Zugriff auf dieses Thema.',
        errorCode: 403
      });
    }

    return next();

  } catch (err) {

    console.error('theme access guard error:', err);

    return next(err);

  }

};