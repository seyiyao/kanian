const fs = require('fs');
const { audit } = require('@utils/audit/audit.helper');
const ACTIONS = require('@utils/audit/audit.actions');
const {
  flashSuccessAndRedirect,
  flashErrorAndRedirect
} = require('@utils/flash');
const {
  importTemplateFromFile
} = require('@qualitaetsradar-services/management/templates/templateImport.service');

module.exports = async function importTemplate(req, res) {

  const mandant_id = req.mandant_id;
  const user = req.session?.tenantUser;
  if (!mandant_id) {
    return flashErrorAndRedirect(req, res, '❌ Mandant nicht erkannt.', '/login');
  }

  if (!req.file) {
    return flashErrorAndRedirect(
      req,
      res,
      '❌ Keine Datei hochgeladen.',
      '/qualitaetsradar/management/templates'
    );
  }

  try {

    const result = await importTemplateFromFile({
      pgClient: req.pgClient,
      filePath: req.file.path,
      mandant_id,
      user
    });

    await audit(
      user,
      mandant_id,
      req.tenantSlug,
      ACTIONS.CASE_CREATE.key,
      'Template per Import erstellt',
      {
        event_type: ACTIONS.CASE_CREATE.category,
        entity: 'begehung_template',
        metadata: {
          template_id: result.template_id,
          imported_questions: result.imported
        }
      },
      req.originalUrl,
      'Qualitaetsradar'
    );

    return flashSuccessAndRedirect(
      req,
      res,
      `✅ Template erfolgreich importiert (${result.imported} Fragen).`,
      '/qualitaetsradar/management/templates'
    );

  } catch (err) {

    console.error('[Template Import]', err);

    return flashErrorAndRedirect(
      req,
      res,
      err.message || '❌ Fehler beim Template-Import.',
      '/qualitaetsradar/management/templates'
    );

  } finally {

    if (req.file?.path && fs.existsSync(req.file.path)) {
      try {
  fs.unlinkSync(req.file.path);
} catch (cleanupErr) {
  console.error(
    '[Template Import] Cleanup failed:',
    cleanupErr.message
  );
}
    }
  }
};