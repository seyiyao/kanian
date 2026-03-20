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
 * Prüfbereich deaktivieren (Soft Delete)
 * 🔐 Experten dürfen nur eigene Themes ändern
 */
module.exports = async function pruefbereicheDeleteController(req, res) {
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

    const deleted = await model.softDeletePruefbereich(
      req.pgClient,
      req.mandant_id,
      value.uuid
    );

    await audit(
  req.session.tenantUser.id,
      req.mandant_id,
      req.tenantSlug,
      'DELETE_PRUEFBEREICH',
      `Prüfbereich deaktiviert: ${deleted.titel}`,
      deleted,
      req.originalUrl
    );

    flashSuccess(req, '🗑️ Prüfbereich deaktiviert.');
  } catch (err) {
    console.error('[Prüfbereich deaktivieren]', err);
    flashError(req, err.message || '❌ Fehler beim Deaktivieren.');
  }

  res.redirect('/qualitaetsradar/management/pruefbereiche');
};
