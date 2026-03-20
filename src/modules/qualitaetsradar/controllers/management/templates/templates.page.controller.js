const templatesModel = require('@qualitaetsradar-models/management/templates');
const { audit } = require('@utils/audit/audit.helper');

module.exports = async function templatesPageController(req, res) {

  const tenant_id = req.mandant_id;
  const user = req.session.tenantUser;
  const { role, themes = [] } = user.begehungen || {};

  try {
    let templates;

    // 🔒 Expert → nur eigenes Theme + nur aktive
    if (role === 'expert') {

      if (!themes.length) {
        templates = [];
      } else {
        templates = await templatesModel.getTemplatesByTheme(
          req.pgClient,
          tenant_id,
          themes[0],
          { onlyActive: true }
        );
      }

    } else {

      // 🟢 QMB → alle Templates
      templates = await templatesModel.getAllTemplates(
        req.pgClient,
        tenant_id
      );
    }

    // 🔢 Fragen zählen je Template (wie vorher stabil)
    for (const t of templates) {
      const { rows } = await req.pgClient.query(
        `
        SELECT COUNT(*)::int AS count
        FROM begehungen_fragen_versionen
        WHERE (daten->>'template_id')::uuid = $1
          AND (daten->>'template_version')::int = $2
        `,
        [t.id, t.version]
      );

      t.fragen_count = rows[0]?.count || 0;
    }

    // 🔤 Status Mapping
    const mapTicketStatus = (status) => {
      switch (status) {
        case 'active': return 'Aktiv';
        case 'draft': return 'Entwurf';
        case 'archived': return 'Archiviert';
        case 'pending': return 'In Prüfung';
        default: return status;
      }
    };

    await audit(
      user,
      tenant_id,
      req.tenantSlug,
      'VIEW_TEMPLATES_PAGE',
      'Template-Übersicht geladen',
      {
        event_type: 'VIEW',
        entity: 'template',
        metadata: {
          role,
          count: templates.length
        }
      },
      req.originalUrl,
      'Begehungen'
    );

    return res.render('management/templates/templates', {
      layout: 'layout',
      title: 'Begehungs-Templates',
      templates,
      user,
      csrfToken: req.csrfToken(),
      mapTicketStatus
    });

  } catch (err) {

    console.error('[templatesPageController]', err);

    return res.status(500).send('❌ Fehler beim Laden der Templates');
  }
};