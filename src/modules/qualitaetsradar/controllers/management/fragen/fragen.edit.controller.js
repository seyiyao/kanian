const model = require('@qualitaetsradar-models/management/fragen');
const pruefbereicheModel = require('@qualitaetsradar-models/management/pruefbereiche');
const ACTIONS = require('@utils/audit/audit.actions');
const { auditView, auditError } =
  require('@qualitaetsradar-services/audit/audit.service');
const { flashErrorAndRedirect } = require('@utils/flash');
const { getAllAnswerSets } = require('@tenant/system/answerSets.model');

module.exports = async function editFrage(req, res) {

  console.log('\n══════════════════════════════');
  console.log('🟪 EDIT_FRAGE CONTROLLER START');
  console.log('Route UUID:', req.params.uuid);
  console.log('AJAX Request?:', req.headers['x-requested-with']);

  const frageId = req.params.uuid;
  const mandant_id = req.session?.user?.mandant_id || req.mandant_id;

  console.log('Mandant:', mandant_id);
  console.log('User:', req.session?.user?.id);

  try {

    const frage = await model.getFrageByUUID(
      req.pgClient,
      frageId,
      mandant_id
    );

    console.log('🟪 Loaded Frage:', frage);

    if (!frage) {
      console.log('🟥 Frage nicht gefunden');
      return flashErrorAndRedirect(
        req,
        res,
        '❌ Frage nicht gefunden.',
        '/qualitaetsradar/management/fragen'
      );
    }

    console.log('🟪 answer_set_key:', frage.answer_set_key);
    console.log('🟪 answer_set_version:', frage.answer_set_version);
    console.log('🟪 pruefbereich_id:', frage.pruefbereich_id);

    const role = req.session.tenantUser?.begehungen?.role;
    const themes = req.session.tenantUser?.begehungen?.themes || [];

    console.log('🟪 Role:', role);
    console.log('🟪 Themes:', themes);

    const pruefbereiche =
      role === 'expert'
        ? await pruefbereicheModel.getPruefbereicheByTheme(
            req.pgClient,
            mandant_id,
            themes[0]
          )
        : await pruefbereicheModel.getActivePruefbereiche(
            req.pgClient,
            mandant_id
          );

    console.log('🟪 Loaded Prüfbereiche:', pruefbereiche?.length);

    const antwortsets = await getAllAnswerSets(req.pgClient);

    console.log('🟪 Loaded AnswerSets:', antwortsets?.length);

    if (req.headers['x-requested-with'] === 'XMLHttpRequest') {
      console.log('🟪 Rendering Drawer Partial');
      return res.render('partials/management/frage-edit-drawer', {
        layout: false,
        frage,
        antwortsets,
        kategorien: pruefbereiche,
        csrfToken: req.csrfToken()
      });
    }

    console.log('🟪 Rendering Full Page');

    return res.render('management/fragen/frage-edit', {
      layout: 'layout',
      frage,
      antwortsets,
      kategorien: pruefbereiche,
      csrfToken: req.csrfToken()
    });

  } catch (err) {

    console.error('🟥 EDIT ERROR:', err);

    return flashErrorAndRedirect(
      req,
      res,
      err.message || '❌ Fehler beim Laden.',
      '/qualitaetsradar/management/fragen'
    );
  }
};