const { formular: formularModel } = require('../../models');
const escapeHtml = require('escape-html');
const { audit } = require('@utils/audit/audit.helper');
const AUDIT = require('@utils/audit/audit.actions');
const { flashErrorAndRedirect } = require('@utils/flash');
const pruefbereichModel =
  require('../../models/management/pruefbereiche');
const { isUUID } = require('@utils/type.utils');

// --------------------------------------------------
// 🔒 Guards
// --------------------------------------------------

function ensurePgClient(req) {
  if (!req.pgClient) {
    const err = new Error('Datenbankverbindung fehlt.');
    err.code = 'NO_PG_CLIENT';
    throw err;
  }
}

function ensureAuthenticated(req) {
  if (!req.tenantUser || !req.mandant_id) {
    const err = new Error('Nicht angemeldet.');
    err.code = 'NOT_AUTHENTICATED';
    throw err;
  }
}

// --------------------------------------------------
// 📋 SESSIONS LIST (MANDANT SAFE / FILTER SAFE)
// --------------------------------------------------

exports.list = async (req, res) => {
  try {
    ensureAuthenticated(req);
    ensurePgClient(req);

    const mandant_id = req.mandant_id;

    // -------------------------------
    // 🔎 Pagination (Hard Limit)
    // -------------------------------
    const page = Math.max(parseInt(req.query.page || '1', 10), 1);
    const limit = 20; // bewusst fix (kein Big Data)
    const offset = (page - 1) * limit;

    // -------------------------------
    // 🔎 Filter Safe Parsing
    // -------------------------------
    const from = req.query.from || null;
    const to = req.query.to || null;

    const kategorie = isUUID(req.query.kategorie)
      ? req.query.kategorie
      : null;

      // --------------------------------------------------
// 🔐 Theme Scope (Expert nur eigene Themen)
// --------------------------------------------------

const user = req.session.tenantUser;
const b = user?.begehungen;

const themes =
  b?.role === 'expert' &&
  Array.isArray(b.themes) &&
  b.themes.length > 0
    ? b.themes
    : null;

    // -------------------------------
    // 📦 Daten laden
    // -------------------------------
const sessions = await formularModel.getSessionsByUser(
  req.pgClient,
  mandant_id,
  {
    limit,
    offset,
    from,
    to,
    kategorie,
    themes
  }
);

    const pruefbereiche =
      await pruefbereichModel.getActivePruefbereiche(
        req.pgClient,
        mandant_id
      );

    // -------------------------------
    // 🔐 CSRF optional
    // -------------------------------
    let csrfToken = '';
    try {
      csrfToken = req.csrfToken();
    } catch (err) {
      // CSRF optional
    }
    // -------------------------------
    // 📝 Audit
    // -------------------------------
    await audit(
    req.tenantUser,
      mandant_id,
      req.tenantSlug,
      AUDIT.CHECKLIST_DASHBOARD,
      'Sessions-Liste geladen',
      {
        page,
        limit,
        filter: { from, to, kategorie }
      },
      req.originalUrl
    );

    // -------------------------------
    // 🎨 Render
    // -------------------------------
    return res.render('sessions/completed', {
      layout: 'layout',
      title: 'Ausgefüllte Begehungen',
      sessions,
      pruefbereiche,
      page,
      limit,
      user: req.session.tenantUser,
      csrfToken,
      checklist: null,
      escapeHtml,
      cspNonce: res.locals?.cspNonce || '',
      query: {
        from,
        to,
        kategorie,
        page
      }
    });

  } catch (err) {
    console.error('[sessions.list] ❌', err.stack || err);

    return flashErrorAndRedirect(
      req,
      res,
      '❌ Fehler beim Laden der Sitzungen.',
      '/qualitaetsradar'
    );
  }
};