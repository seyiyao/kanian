const model = require('@qualitaetsradar-models/management/fragen');
const { audit } = require('@utils/audit/audit.helper');
const { flashErrorAndRedirect } = require('@utils/flash');

module.exports = async function getFrageVersionen(req, res) {
  try {
    const mandant_id = req.session?.user?.mandant_id || req.mandant_id;
    const uuid = req.params.uuid;

    const frage = await model.getFrageByUUID(
      req.pgClient,
      uuid,
      mandant_id
    );

    if (!frage) {
      return flashErrorAndRedirect(
        req,
        res,
        '❌ Frage nicht gefunden.',
        '/begehungen/fragen'
      );
    }

    const versionen = await model.getFrageVersionen(
      req.pgClient,
      uuid,
      mandant_id
    );

    await audit(
      req.tenantUser,
      mandant_id,
      req.tenantSlug,
      'VIEW_FRAGE_VERSIONEN',
      `Versionen für Frage "${frage.frage}" geladen`,
      { uuid, versionenCount: versionen.length },
      req.originalUrl
    );

    return res.render('begehungen-fragen-versionen', {
      title: 'Frage-Versionen',
      layout: 'layout',
      frage,
      versionen,
      csrfToken: req.csrfToken(),
      user: req.session.tenantUser
    });
  } catch (err) {
    return flashErrorAndRedirect(
      req,
      res,
      '❌ Fehler beim Laden der Versionen.',
      '/begehungen/fragen'
    );
  }
};
