const model = require('../../../models/management/checklists');
const { checklistCreateSchema } = require('../../../validators/checklist.validator');
const { audit } = require('@utils/audit/audit.helper');
const {
  flashSuccess,
  flashError,
  flashAndRedirect
} = require('@utils/flash');

/**
 * Neue Checkliste erstellen
 */
module.exports = async function checklistsCreateController(req, res) {
  const pgClient = req.pgClient;
  const mandant_id =
    req.mandant_id || req.session?.user?.mandant_id || req.session?.tenant_id;

  try {
    if (!mandant_id) {
      return flashAndRedirect(
        req,
        res,
        'error',
        '❌ Kein Mandant zugewiesen. Bitte neu anmelden.',
        '/login'
      );
    }

    const validated = await checklistCreateSchema.validateAsync(req.body);
    const result = await model.createChecklist(pgClient, {
      ...validated,
      mandant_id,
      created_by: req.tenantUser.id
    });

    await audit(
  req.session.tenantUser.id,
      mandant_id,
      req.tenantSlug,
      'CREATE_CHECKLIST',
      `Checkliste "${result.title}" erstellt`,
      { checklist: result },
      req.originalUrl
    );

    flashSuccess(req, '✅ Neue Checkliste erstellt.');
  } catch (err) {
    console.error('[Checkliste erstellen] Fehler:', err);

    const msg =
      err.isJoi && err.details?.length
        ? '❌ Eingabefehler: ' + err.details.map(d => d.message).join(', ')
        : err.message || '❌ Fehler beim Erstellen.';

    flashError(req, msg);
  }

  res.redirect('/qualitaetsradar');
};
