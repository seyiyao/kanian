const model = require('@qualitaetsradar-models/management/fragen');
const pruefbereicheModel = require('@qualitaetsradar-models/management/pruefbereiche');
const { getAllAnswerSets } = require('@tenant/system/answerSets.model');
const { audit } = require('@utils/audit/audit.helper');
const { flashErrorAndRedirect, flashAndRedirect } = require('@utils/flash');

const PAGE_SIZE = 20;

module.exports = async function getFragen(req, res) {
  try {
    const mandant_id = req.mandant_id;

    if (!mandant_id) {
      return flashAndRedirect(
        req,
        res,
        'error',
        '❌ Kein Mandant.',
        '/login'
      );
    }

    const role = req.session.tenantUser?.begehungen?.role;
    const themes = req.session.tenantUser?.begehungen?.themes || [];
    const selectedKategorie = req.query.kategorie || null;

    const rawPage = parseInt(req.query.page || '1', 10);
    const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;

// 🔒 Create-Form benötigt immer Antwortsets
const antwortsets = await getAllAnswerSets(req.pgClient);

const kategorien =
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

    let fragen = [];
    let pagination = null;

    if (selectedKategorie) {

      const result = await model.getFragenByPruefbereich(
        req.pgClient,
        mandant_id,
        selectedKategorie,
        {
          limit: PAGE_SIZE,
          offset: (page - 1) * PAGE_SIZE
        }
      );

      const totalCount = result.totalCount;
      const totalPages = Math.max(Math.ceil(totalCount / PAGE_SIZE), 1);
      const safePage = Math.min(page, totalPages);

      fragen = result.rows;

      pagination = {
        page: safePage,
        totalPages,
        totalCount
      };

      // 🔥 ANSWERSET-ANREICHERUNG (Enterprise korrekt)
      const answerSets = await getAllAnswerSets(req.pgClient);

      const map = {};
      for (const s of answerSets) {
        map[`${s.key}@${s.version}`] = s;
      }

      for (const f of fragen) {
        if (f.answer_set_key && f.answer_set_version) {
          f.antwortset =
            map[`${f.answer_set_key}@${f.answer_set_version}`] || null;
        }
      }
    }

    await audit(
      req.tenantUser,
      mandant_id,
      req.tenantSlug,
      'VIEW_FRAGEN',
      'Fragenübersicht geladen',
      {
        event_type: 'VIEW',
        entity: 'frage',
        metadata: {
          selectedKategorie,
          page: pagination?.page || 1,
          count: fragen.length
        }
      },
      req.originalUrl,
      'Begehungen'
    );

    return res.render('management/fragen/fragen', {
      title: '📄 Begehungsfragen',
      layout: 'layout',
      fragen,
      kategorien,
      selectedKategorie,
      pagination,
      queryString: req.query,
      user: req.session.tenantUser,
      antwortsets,
      csrfToken: req.csrfToken()
    });

  } catch (err) {
    console.error(err);

    return flashErrorAndRedirect(
      req,
      res,
      '❌ Fehler beim Laden.',
      '/dashboard'
    );
  }
};