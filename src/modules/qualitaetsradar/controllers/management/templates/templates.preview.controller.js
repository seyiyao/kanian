const templatesModel = require('@qualitaetsradar-models/management/templates');
const { getAllAnswerSets } = require('@tenant/system/answerSets.model');
const { audit } = require('@utils/audit/audit.helper');
const { flashErrorAndRedirect } = require('@utils/flash');

module.exports = async function previewTemplate(req, res) {

  const tenant_id = req.mandant_id;
  const user = req.session?.tenantUser;  const { role } = user?.begehungen || {};
  const template_id = req.params.id;

  if (!tenant_id || !template_id) {
    return flashErrorAndRedirect(
      req,
      res,
      '❌ Ungültige Template-Vorschau.',
      '/qualitaetsradar/management/templates'
    );
  }

  try {

    /* =========================================================
       📦 Template laden (mandantengesichert im Model)
       ========================================================= */

    const template =
      role === 'qmb'
        ? await templatesModel.getTemplateById(
            req.pgClient,
            tenant_id,
            template_id
          )
        : await templatesModel.getActiveTemplateById(
            req.pgClient,
            tenant_id,
            template_id
          );

    if (!template) {
      return flashErrorAndRedirect(
        req,
        res,
        '❌ Template nicht gefunden.',
        '/qualitaetsradar/management/templates'
      );
    }

    /* =========================================================
       📝 Fragen laden (IMMER über template_id, status-unabhängig)
       ========================================================= */

    const { rows: fragen } = await req.pgClient.query(
      `
      SELECT *
      FROM begehungen_fragen
      WHERE mandant_id = $1
        AND template_id = $2
      ORDER BY position ASC
      `,
      [tenant_id, template.id]
    );

    /* =========================================================
       🔗 Antwortsets zuordnen
       ========================================================= */

    const answerSets = await getAllAnswerSets(req.pgClient);

    const answerSetMap = {};
    for (const s of answerSets) {
      answerSetMap[`${s.key}@${s.version}`] = s;
    }

    for (const f of fragen) {
      if (f.answer_set_key && f.answer_set_version) {
        f.antwortset =
          answerSetMap[
            `${f.answer_set_key}@${f.answer_set_version}`
          ] || null;
      } else {
        f.antwortset = null;
      }
    }

    /* =========================================================
       🔐 Audit
       ========================================================= */

    await audit(
      user,
      tenant_id,
      req.tenantSlug,
      'VIEW_TEMPLATE_PREVIEW',
      'Template-Vorschau geladen',
      {
        event_type: 'VIEW',
        entity: 'template',
        entity_id: template_id,
        metadata: {
          role,
          fragenCount: fragen.length,
          status: template.status
        }
      },
      req.originalUrl,
      'Begehungen'
    );

    /* =========================================================
       🎨 Render
       ========================================================= */

    return res.render('management/templates/template-preview', {
      layout: 'layout',
      title: '👁 Template-Vorschau',
      template,
      fragen,
      csrfToken: req.csrfToken(),
      user
    });

  } catch (err) {

    console.error('[Template Preview]', err);

    return flashErrorAndRedirect(
      req,
      res,
      '❌ Fehler bei der Template-Vorschau.',
      '/qualitaetsradar/management/templates'
    );
  }
};