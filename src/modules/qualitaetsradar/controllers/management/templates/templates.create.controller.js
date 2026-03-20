const model = require('@qualitaetsradar-models/management/templates');
const { audit } = require('@utils/audit/audit.helper');
const ACTIONS = require('@utils/audit/audit.actions');
const begehungThemes = require('@tenant/system/begehungThemes');
const {
  flashSuccessAndRedirect,
  flashErrorAndRedirect
} = require('@utils/flash');

module.exports = async function templatesCreateController(req, res) {
  const mandant_id = req.mandant_id;
  const user = req.session?.tenantUser;
    const { theme } = req.body;
  const { role, themes = [] } = user?.begehungen || {};

  if (!mandant_id) {
    return flashErrorAndRedirect(req, res, '❌ Mandant fehlt.', '/login');
  }

  if (!theme || !begehungThemes[theme]) {
    return flashErrorAndRedirect(
      req,
      res,
      '❌ Ungültiges Theme.',
      '/qualitaetsradar/management/templates'
    );
  }

  if (role === 'expert' && !themes.includes(theme)) {
    return flashErrorAndRedirect(
      req,
      res,
      '❌ Keine Berechtigung für dieses Theme.',
      '/qualitaetsradar/management/templates'
    );
  }

  try {
    const template = await model.createTemplate(req.pgClient, {
      mandant_id,
      theme,
      created_by: user.id
    });

    await audit(
      user,
      mandant_id,
      req.tenantSlug,
      ACTIONS.CASE_CREATE.key,
      `Template (${theme}) erstellt`,
      {
        event_type: ACTIONS.CASE_CREATE.category,
        entity: 'begehung_template',
        metadata: {
          template_id: template.id,
          template_version: template.version,
          theme
        }
      },
      req.originalUrl,
      'Qualitaetsradar'
    );

    return flashSuccessAndRedirect(
      req,
      res,
      `✅ Template (${theme}) erfolgreich erstellt (draft).`,
      '/qualitaetsradar/management/templates'
    );

  } catch (err) {
    console.error('[createTemplate]', err);
    return flashErrorAndRedirect(
      req,
      res,
      err.message || '❌ Fehler beim Erstellen.',
      '/qualitaetsradar/management/templates'
    );
  }
};