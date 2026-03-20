// 📁 form.start.controller.js

const pruefbereicheModel =
  require('@qualitaetsradar-models/management/pruefbereiche');

const escapeHtml = require('escape-html');
const { audit } = require('@utils/audit/audit.helper');
const AUDIT = require('@utils/audit/audit.actions');
const { flashErrorAndRedirect } = require('@utils/flash');

function ensurePgClient(req) {
  if (!req.pgClient) throw new Error('NO_PG_CLIENT');
}

function ensureAuthenticated(req) {
  if (!req.tenantUser) throw new Error('NOT_AUTHENTICATED');
}

const resolveUserName = (req) =>
  req.tenantUser?.name ||
  req.tenantUser?.displayName ||
  req.tenantUser?.email ||
  'Unbekannt';

exports.formStart = async (req, res) => {
  try {
    ensureAuthenticated(req);
    ensurePgClient(req);

    let kategorien =
    await pruefbereicheModel.getActivePruefbereiche(
      req.pgClient,
      req.mandant_id
    );
  
  /* --------------------------------------------------
     🔐 Theme Scope Filter
  -------------------------------------------------- */
  
  if (req.themeScope?.themes) {
  
    kategorien = kategorien.filter(k =>
      req.themeScope.themes.includes(k.theme)
    );
  
  }

      let csrfToken = '';
      try {
        csrfToken = req.csrfToken();
      } catch (err) {
        // CSRF optional
      }
      await audit(
        req.tenantUser,
        req.mandant_id,
        req.tenantSlug,
        AUDIT.CHECKLIST_START.key,
        'Begehung gestartet',
        {
          event_type: AUDIT.CHECKLIST_START.category
        },
        req.originalUrl,
        'Qualitaetsradar'
      );

    return res.render('form/start', {
      layout: 'layout',
      title: '📋 Begehung starten',
      kategorien,
      user: req.session.tenantUser,
      currentUserName: resolveUserName(req),
      escapeHtml,
      csrfToken,
      cspNonce: res.locals?.cspNonce || ''
    });

  } catch (err) {
    console.error('[formStart] ❌', err);
    return flashErrorAndRedirect(
      req,
      res,
      '❌ Fehler beim Start der Begehung.',
      '/begehungen'
    );
  }
};
