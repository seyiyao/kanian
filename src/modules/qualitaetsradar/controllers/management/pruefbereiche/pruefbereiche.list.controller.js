const model = require('../../../models/management/pruefbereiche');
const { audit } = require('@utils/audit/audit.helper');
const { flashError } = require('@utils/flash');
const begehungThemes = require('@tenant/system/begehungThemes');

function normalize(pruefbereiche) {
  return pruefbereiche.map(p => ({
    ...p,
    aktiv: p.aktiv === true || p.aktiv === 1 || p.aktiv === '1'
  }));
}

module.exports = async function pruefbereicheListController(req, res) {
  const mandant_id = req.mandant_id;

  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = 10;
  const offset = (page - 1) * limit;

  const showAll = req.query.showAll === '1';
  const search = req.query.search?.trim() || '';
  const sort = req.query.sort || 'titel';

  const role = req.session.tenantUser?.begehungen?.role;
  const themes = req.session.tenantUser?.begehungen?.themes || [];

  try {
    let result;

    if (role === 'expert') {
      result = await model.getPruefbereicheByThemePaginated(
        req.pgClient,
        mandant_id,
        themes[0],
        { limit, offset }
      );
    } else {
      result = await model.searchPruefbereichePaginated(
        req.pgClient,
        mandant_id,
        {
          search,
          onlyActive: !showAll,
          sort,
          limit,
          offset
        }
      );
    }

    const pruefbereiche = normalize(result.rows);

    const totalPages = Math.ceil(result.totalCount / limit);

    const pagination = {
      page,
      totalPages,
      totalCount: result.totalCount
    };

    await audit(
      req.tenantUser,
      mandant_id,
      req.tenantSlug,
      'VIEW_PRUEFBEREICHE',
      `Prüfbereiche geladen (${result.totalCount})`,
      {
        event_type: 'VIEW',
        entity: 'pruefbereich',
        metadata: {
          role,
          page,
          totalCount: result.totalCount
        }
      },
      req.originalUrl,
      'Begehungen'
    );

    return res.render('management/pruefbereiche/pruefbereiche', {
      title: 'Prüfbereiche',
      kategorien: pruefbereiche,
      pagination,
      queryString: req.query,
      showAll,
      search,
      sort,
      begehungThemes,
      success: res.locals.successMessages,
      error: res.locals.errorMessages
    });

  } catch (err) {
    console.error('[Prüfbereiche Dashboard]', err);

    await audit(
      req.tenantUser,
      mandant_id,
      req.tenantSlug,
      'VIEW_PRUEFBEREICHE_ERROR',
      err.message,
      {
        event_type: 'ERROR',
        entity: 'pruefbereich',
        metadata: { error: err.message }
      },
      req.originalUrl,
      'Begehungen'
    );

    flashError(req, 'Fehler beim Laden der Prüfbereiche.');
    return res.redirect('/dashboard');
  }
};