// 📁 fragen.create-drawer.controller.js

const { getAllAnswerSets } =
  require('@tenant/system/answerSets.model');

const { flashErrorAndRedirect } =
  require('@utils/flash');

module.exports = async function createDrawer(req, res) {

  const mandant_id =
    req.session?.user?.mandant_id || req.mandant_id;

  if (!mandant_id) {
    return flashErrorAndRedirect(
      req,
      res,
      '❌ Nicht autorisiert.',
      '/login'
    );
  }

  if (!req.pgClient) {
    return res.status(500).send('❌ Tenant DB connection missing.');
  }

  try {

    const { kategorie } = req.query;

    const antwortsets =
      await getAllAnswerSets(req.pgClient);

    // 🔥 WICHTIG: gleicher Render-Pfad wie EDIT
    return res.render(
      'partials/management/frage-create-drawer',
      {
        layout: false,
        csrfToken: req.csrfToken(),
        selectedKategorie: kategorie || '',
        antwortsets
      }
    );

  } catch (err) {

    console.error('[CREATE_DRAWER_ERROR]', err);

    return flashErrorAndRedirect(
      req,
      res,
      '❌ Drawer konnte nicht geladen werden.',
      '/qualitaetsradar/management/fragen'
    );
  }
};