const { audit } = require('@utils/audit/audit.helper');

module.exports = async function templatesImportPageController(req, res) {
  const user = req.session.tenantUser;
  const tenant_id = req.mandant_id;

  try {
    await audit(
      user,
      tenant_id,
      req.tenantSlug,
      'VIEW_TEMPLATE_IMPORT_PAGE',
      'Template-Import-Seite geöffnet',
      {
        event_type: 'VIEW',
        entity: 'template',
        metadata: {
          context: 'import'
        }
      },
      req.originalUrl,
      'Begehungen'
    );

    return res.render('management/templates/templates-import', {
      layout: 'layout',
      title: 'Templates importieren',
      csrfToken: req.csrfToken(),
      user
    });

  } catch (err) {
    console.error('[templatesImportPageController]', err);

    await audit(
      user,
      tenant_id,
      req.tenantSlug,
      'VIEW_TEMPLATE_IMPORT_PAGE_ERROR',
      err.message,
      {
        event_type: 'ERROR',
        entity: 'template',
        metadata: { error: err.message }
      },
      req.originalUrl,
      'Begehungen'
    );

    return res.status(500).send('❌ Fehler beim Laden der Import-Seite');
  }
};
