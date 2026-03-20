'use strict';

const searchService = require('./search.service');

exports.globalSearch = async (req, res) => {
  try {
    const q = req.query.q?.trim();

    if (!q) {
      return res.redirect('/dashboard');
    }

    const results = await searchService.searchAll({
      pgClient: req.pgClient,
      tenantId: req.session.tenantUser.tenant_id,
      query: q
    });

    res.render('search/search-global', {
      layout: 'layout',
      title: `Suche: ${q}`,
      query: q,
      results
    });

  } catch (err) {
    console.error('Search Error:', err);
    res.status(500).render('error', {
      layout: 'layout',
      title: 'Suchfehler',
      errorCode: 500,
      errorTitle: 'Fehler',
      errorMessage: 'Fehler bei der Suche.'
    });
  }
};
