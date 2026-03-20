const { audit } = require('@utils/audit/audit.helper');
const ACTIONS = require('@utils/audit/audit.actions');

const {
  flashSuccessAndRedirect,
  flashErrorAndRedirect
} = require('@utils/flash');

module.exports = async function submitTemplateReview(req, res) {

  const tenant_id = req.mandant_id;
  const user = req.session?.tenantUser;
  const { id } = req.params;

  if (!tenant_id) {
    return flashErrorAndRedirect(
      req,
      res,
      '❌ Mandant nicht gefunden.',
      '/qualitaetsradar/management/templates'
    );
  }

  try {

    const { rowCount } = await req.pgClient.query(
        `
        UPDATE begehung_templates
        SET
          status = 'pending',
          lock_version = lock_version + 1
        WHERE id = $1
          AND tenant_id = $2
          AND status = 'draft'
          AND lock_version = $3
        `,
        [id, tenant_id, req.body.lock_version]
        );

    if (!rowCount) {
        return flashErrorAndRedirect(
          req,
          res,
          '⚠️ Checkliste wurde zwischenzeitlich geändert. Bitte neu laden.',
          '/qualitaetsradar/management/templates'
        );
      }

    await audit(
      user,
      tenant_id,
      req.tenantSlug,
      ACTIONS.CASE_REVIEW_REQUESTED?.key || 'TEMPLATE_REVIEW_REQUESTED',
      'Template zur Prüfung eingereicht',
      {
        event_type: 'REVIEW',
        entity: 'begehung_template',
        entity_id: id
      },
      req.originalUrl,
      'Qualitaetsradar'
    );

    return flashSuccessAndRedirect(
      req,
      res,
      '✅ Template wurde zur Prüfung eingereicht.',
      '/qualitaetsradar/management/templates'
    );

  } catch (err) {

    console.error('[submitTemplateReview]', err);

    return flashErrorAndRedirect(
      req,
      res,
      '❌ Fehler beim Einreichen zur Prüfung.',
      '/qualitaetsradar/management/templates'
    );
  }
};