const model = require('../../../models/management/checklists');
const { audit } = require('@utils/audit/audit.helper');
const {
  flashError,
  flashAndRedirect
} = require('@utils/flash');

/**
 * Dashboard: Alle Checklisten anzeigen
 */
module.exports = async function checklistsListController(req, res) {
  try {
    const pgClient = req.pgClient;
    const mandant_id =
      req.mandant_id || req.session?.user?.mandant_id || req.session?.tenant_id;

    if (!mandant_id) {
      return flashAndRedirect(
        req,
        res,
        'error',
        '❌ Kein Mandant zugewiesen. Bitte neu anmelden.',
        '/login'
      );
    }

    const checklists = await model.getAllChecklists(pgClient, mandant_id);

    await audit(
  req.session.tenantUser.id,
      mandant_id,
      req.tenantSlug,
      'VIEW_CHECKLIST_DASHBOARD',
      `Checklisten-Dashboard geladen (${checklists.length} Checklisten)`,
      { count: checklists.length },
      req.originalUrl
    );

    res.render('management/dashboard/checklist-overview', {
      title: '📋 Checklisten-Verwaltung',
      layout: 'layout',
      user: req.session.tenantUser,
      checklists,
      success: res.locals.successMessages,
      error: res.locals.errorMessages
    });
  } catch (err) {
    console.error('[Checklisten Dashboard] Fehler:', err);
    flashError(req, '❌ Fehler beim Laden der Checklisten.');
    res.redirect('/dashboard');
  }
};
