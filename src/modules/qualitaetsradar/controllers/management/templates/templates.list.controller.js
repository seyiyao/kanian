const model = require('@qualitaetsradar-models/management/templates');
const { audit } = require('@utils/audit/audit.helper');
const { flashErrorAndRedirect } = require('@utils/flash');

module.exports = async function listTemplates(req, res) {
  try {
    const tenant_id = req.mandant_id;
    const user = req.session.tenantUser;
    const role = user?.begehungen?.role;

    if (!tenant_id) {
      return flashErrorAndRedirect(
        req,
        res,
        '❌ Kein Mandant.',
        '/login'
      );
    }

    const selectedTheme = req.query.theme || null;

    // 🎯 Themes bestimmen
    const availableThemes =
      role === 'expert'
        ? user?.begehungen?.themes || []
        : await model.getDistinctThemes(req.pgClient, tenant_id);

    let templates;

    // ❗ WICHTIG: KEIN STATUS FILTER MEHR
    if (selectedTheme) {
      templates = await model.getTemplatesByTheme(
        req.pgClient,
        tenant_id,
        selectedTheme
      );
    } else {
      templates = await model.getAllTemplates(
        req.pgClient,
        tenant_id
      );
    }

    // 🔒 Theme Scope (Expert Einschränkung)
    const scopeThemes = req.themeScope?.themes;

    if (Array.isArray(scopeThemes) && scopeThemes.length > 0) {
      templates = templates.filter(t =>
        scopeThemes.includes(t.theme)
      );
    }

    await audit(
      user,
      tenant_id,
      req.tenantSlug,
      'VIEW_TEMPLATES',
      'Templateübersicht geladen',
      {
        event_type: 'VIEW',
        entity: 'template',
        metadata: {
          selectedTheme,
          count: templates.length
        }
      },
      req.originalUrl,
      'Begehungen'
    );

    return res.render('management/templates/templates', {
      layout: 'layout',
      title: '📑 Templates',
      templates,
      availableThemes,
      selectedTheme,
      csrfToken: req.csrfToken(),
      user
    });

  } catch (err) {
    console.error(err);

    return flashErrorAndRedirect(
      req,
      res,
      '❌ Fehler beim Laden der Templates.',
      '/dashboard'
    );
  }
};