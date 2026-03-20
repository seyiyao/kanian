const model = require('@qualitaetsradar-models/management/pruefbereiche');
const {
  kategorieDeleteSchema
} = require('@qualitaetsradar-validators/kategorien.validator');
const { audit } = require('@utils/audit/audit.helper');
const {
  flashError,
  flashSuccess
} = require('@utils/flash');

/**
 * Prüfbereich reaktivieren
 * 🔐 Experten dürfen nur eigene Themes ändern
 */
module.exports = async function pruefbereicheReactivateController(req, res) {
  const { error, value } = kategorieDeleteSchema.validate({
    uuid: req.params.id || req.body.uuid
  });

  if (error) {
    flashError(req, '❌ Ungültige ID.');
    return res.redirect('/qualitaetsradar/management/pruefbereiche');
  }

  const role = req.session.tenantUser?.begehungen?.role;
  const themes = req.session.tenantUser?.begehungen?.themes || [];

  try {
    const current = await model.getById(
      req.pgClient,
      req.mandant_id,
      value.uuid
    );

    if (!current) {
      throw new Error('❌ Prüfbereich nicht gefunden.');
    }

    if (role === 'expert' && current.theme !== themes[0]) {
      throw new Error('❌ Keine Berechtigung für diesen Prüfbereich.');
    }

    const reactivated = await model.reactivatePruefbereich(
      req.pgClient,
      req.mandant_id,
      value.uuid
    );

    await audit(
  req.session.tenantUser.id,
      req.mandant_id,
      req.tenantSlug,
      'REACTIVATE_PRUEFBEREICH',
      `Prüfbereich reaktiviert: ${reactivated.titel}`,
      reactivated,
      req.originalUrl
    );

    flashSuccess(req, '♻️ Prüfbereich reaktiviert.');
  } catch (err) {
    console.error('[Prüfbereich reaktivieren]', err);
    flashError(req, err.message || '❌ Fehler beim Reaktivieren.');
  }

  res.redirect('/qualitaetsradar/management/pruefbereiche');
};
