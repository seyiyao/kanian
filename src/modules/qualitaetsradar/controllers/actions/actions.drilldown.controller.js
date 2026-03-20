// 📁 src/modules/qualitaetsradar/controllers/actions/actions.drilldown.controller.js

const { formular } = require('../../models');
const escapeHtml = require('escape-html');
const { audit } = require('@utils/audit/audit.helper');
const AUDIT = require('@utils/audit/audit.actions');

const {
  flashErrorAndRedirect
} = require('@utils/flash');

// --------------------------------------------------
// 🔽 DRILLDOWN (ZENTRALE IMPLEMENTIERUNG)
// --------------------------------------------------

async function drilldown(req, res) {
  try {
    const { frage_id, antwort } = req.params;

    const { sessions, counter } =
      await formular.getSessionsByFrageAntwort(
        req.pgClient,
        req.mandant_id,
        req.session.tenantUser.fachbereiche,
        frage_id,
        antwort
      );

    let csrfToken = '';
    try {
      csrfToken = req.csrfToken();
    } catch (err) {
      // CSRF optional
    }
    res.render('checklist-question-detail', {
      layout: 'layout',
      title: '📌 Detail – Antworten zu Frage',
      frage_id,
      antwort,
      sessions,
      counter,
      csrfToken,
      user: req.session.tenantUser,
      escapeHtml
    });

    await audit(
  req.session.tenantUser.id,
      req.mandant_id,
      req.tenantSlug,
      AUDIT.MASSNAHME_DRILLDOWN_VIEW,
      `Drilldown für Frage ${frage_id}`,
      { frage_id, antwort },
      req.originalUrl
    );
  } catch (err) {
    console.error('[actions.drilldown] ❌', err);
    return flashErrorAndRedirect(
      req,
      res,
      '❌ Fehler beim Laden des Drilldowns.',
      '/qualitaetsradar/actions/grouped'
    );
  }
}

// --------------------------------------------------
// 🔗 EXPORTS (1:1 IDENTISCH)
// --------------------------------------------------

exports.drilldown = drilldown;
exports.createFromDrilldown = drilldown;
