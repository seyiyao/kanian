'use strict';

const { management } = require('@qualitaetsradar-models');

const pruefbereicheModel = management.pruefbereiche;

module.exports = async (req, res, next) => {

  const user = req.tenantUser;
  const b = user?.begehungen;

  if (!user || !b) {
    return res.status(403).render('error', {
      title: 'Zugriff verweigert',
      errorMessage: 'Kein Begehungszugriff konfiguriert.',
      errorCode: 403
    });
  }

  /* QMB darf alles */

  if (b.role === 'qmb') {
    return next();
  }

  try {

    const pruefbereichId =
      req.body.pruefbereich_id ||
      req.params.pruefbereichId ||
      req.params.id;

    if (!pruefbereichId) {
      return res.status(400).render('error', {
        title: 'Fehlende Angabe',
        errorMessage: 'Prüfbereich-ID fehlt.',
        errorCode: 400
      });
    }

    const pruefbereich =
      await pruefbereicheModel.getById(
        req.pgClient,
        pruefbereichId
      );

    if (!pruefbereich) {
      return res.status(404).render('error', {
        title: 'Nicht gefunden',
        errorMessage: 'Prüfbereich nicht gefunden.',
        errorCode: 404
      });
    }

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

    console.error('theme guard error:', err);

    return next(err);

  }

};