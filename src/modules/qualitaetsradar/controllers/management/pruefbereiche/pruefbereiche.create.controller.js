// 📁 controllers/management/pruefbereiche/pruefbereiche.create.controller.js
const model = require('../../../models/management/pruefbereiche');
const {
  kategorieCreateSchema
} = require('../../../validators/kategorien.validator'); // bewusst weiterverwendet
const { audit } = require('@utils/audit/audit.helper');
const begehungThemes = require('@tenant/system/begehungThemes');
const {
  flashError,
  flashSuccess,
  flashAndRedirect
} = require('@utils/flash');

/**
 * Prüfbereich erstellen
 * 🔐 Experten dürfen nur im eigenen Theme anlegen
 */
module.exports = async function pruefbereicheCreateController(req, res) {
  const { error, value } = kategorieCreateSchema.validate(req.body);
  if (error) {
    flashError(req, `❌ Eingabefehler: ${error.message}`);
    return res.redirect('/qualitaetsradar/management/pruefbereiche');
  }

  const role = req.session.tenantUser?.begehungen?.role;
  const themes = req.session.tenantUser?.begehungen?.themes || [];

  try {
    const mandant_id = req.session?.user?.mandant_id || req.mandant_id;
    if (!mandant_id) {
      return flashAndRedirect(
        req,
        res,
        'error',
        '❌ Kein Mandant gefunden.',
        '/dashboard'
      );
      
    }

// 🔐 Theme validieren (Single Source of Truth)
if (!begehungThemes[value.theme]) {
  throw new Error('❌ Ungültiges Hauptthema.');
}

// 🔐 Experten: nur eigene Themes
if (role === 'expert' && !themes.includes(value.theme)) {
  throw new Error('❌ Keine Berechtigung für dieses Hauptthema.');
}

// 🔐 QMB: keine Einschränkung


    const created = await model.createPruefbereich(
      req.pgClient,
      mandant_id,
      value.theme,
      value.titel
    );

    await audit(
  req.session.tenantUser.id,
      mandant_id,
      req.tenantSlug,
      'CREATE_PRUEFBEREICH',
      `Prüfbereich "${created.titel}" (${created.theme}) erstellt`,
      {
        pruefbereich_id: created.uuid,
        titel: created.titel,
        theme: created.theme,
        role
      },
      req.originalUrl
    );

    flashSuccess(req, '✅ Prüfbereich hinzugefügt.');
  } catch (err) {
    console.error('[Prüfbereich erstellen]', err);
    flashError(req, err.message || '❌ Fehler beim Hinzufügen.');
  }

  res.redirect('/qualitaetsradar/management/pruefbereiche');
};
