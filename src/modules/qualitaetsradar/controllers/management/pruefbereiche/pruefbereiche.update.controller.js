// 📁 controllers/management/pruefbereiche/pruefbereiche.update.controller.js
const model = require('@qualitaetsradar-models/management/pruefbereiche');
const {
  kategorieUpdateSchema
} = require('@qualitaetsradar-validators/kategorien.validator');
const { audit } = require('@utils/audit/audit.helper');
const {
  flashError,
  flashSuccess
} = require('@utils/flash');

/**
 * Prüfbereich aktualisieren
 * 🔐 Experten dürfen nur eigene Themes ändern
 */
module.exports = async function pruefbereicheUpdateController(req, res) {
  const { error, value } = kategorieUpdateSchema.validate(req.body);
  if (error) {
    flashError(req, `❌ Eingabefehler: ${error.message}`);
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

    const updated = await model.updatePruefbereich(
      req.pgClient,
      req.mandant_id,
      value.uuid,
      value.titel
    );

    await audit(
  req.session.tenantUser.id,
      req.mandant_id,
      req.tenantSlug,
      'UPDATE_PRUEFBEREICH',
      `Prüfbereich aktualisiert: ${updated.titel}`,
      updated,
      req.originalUrl
    );

    flashSuccess(req, '✏️ Prüfbereich aktualisiert.');
  } catch (err) {
    console.error('[Prüfbereich aktualisieren]', err);
    flashError(req, err.message || '❌ Fehler beim Aktualisieren.');
  }

  res.redirect('/qualitaetsradar/management/pruefbereiche');
};
