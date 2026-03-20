// 📁 src/modules/qualitaetsradar/controllers/form/form.render.controller.js

const { formular: formularModel } = require('../../models');
const sessionModel =
  require('@qualitaetsradar-models/management/sessions');

const pruefbereicheModel =
  require('@qualitaetsradar-models/management/pruefbereiche');

const escapeHtml = require('escape-html');
const { audit } = require('@utils/audit/audit.helper');
const AUDIT = require('@utils/audit/audit.actions');

const {
  flashErrorAndRedirect
} = require('@utils/flash');

const { assertFachbereichAccess } =
  require('@utils/rbac/fachbereich.guard');

/* =====================================================
   🔒 Guards
===================================================== */

function ensurePgClient(req) {
  if (!req.pgClient) throw new Error('NO_PG_CLIENT');
}

function ensureAuthenticated(req) {
  if (!req.tenantUser) throw new Error('NOT_AUTHENTICATED');
}

const isUuid = (v) =>
  typeof v === 'string' &&
  /^[0-9a-fA-F-]{36}$/.test(v);

const resolveUserName = (req) =>
  req.tenantUser?.name ||
  req.tenantUser?.displayName ||
  req.tenantUser?.email ||
  'Unbekannt';

/* =====================================================
   📝 FORM RENDER
===================================================== */

exports.renderFormular = async (req, res) => {
  try {
    ensureAuthenticated(req);
    ensurePgClient(req);

    const mandant_id = req.mandant_id;

    /* --------------------------------------------------
       🔑 Session laden
    -------------------------------------------------- */

    const session_id = String(
      req.query?.session_id || ''
    ).trim();

    if (!isUuid(session_id)) {
      return flashErrorAndRedirect(
        req,
        res,
        '❌ Ungültige Session.',
        '/qualitaetsradar/form/start'
      );
    }

    const session =
      await sessionModel.getSessionById(
        req.pgClient,
        session_id,
        mandant_id
      );

    if (!session) {
      return flashErrorAndRedirect(
        req,
        res,
        '❌ Session nicht gefunden.',
        '/qualitaetsradar/form/start'
      );
    }

    const pruefbereich_id = session.pruefbereich_id;

    /* --------------------------------------------------
       🔑 Prüfbereich laden
    -------------------------------------------------- */

    const kategorie =
      await pruefbereicheModel.getById(
        req.pgClient,
        mandant_id,
        pruefbereich_id
      );

    if (!kategorie) {
      return flashErrorAndRedirect(
        req,
        res,
        '❌ Prüfbereich nicht gefunden.',
        '/qualitaetsradar/form/start'
      );
    }

    /* --------------------------------------------------
       🔒 Zugriff prüfen
    -------------------------------------------------- */

    assertFachbereichAccess(
      req.tenantUser,
      kategorie
    );

    /* --------------------------------------------------
       📝 Fragen aus SNAPSHOT laden
    -------------------------------------------------- */

    const fragen =
      await formularModel.getFragenBySession(
        req.pgClient,
        mandant_id,
        session.uuid
      );

    /* --------------------------------------------------
       🔐 CSRF
    -------------------------------------------------- */

    let csrfToken = '';
    try {
      csrfToken = req.csrfToken();
    } catch (err) {
      // CSRF optional
    }

    /* --------------------------------------------------
       🧾 Audit
    -------------------------------------------------- */

    await audit(
      req.tenantUser,
      mandant_id,
      req.tenantSlug,
      AUDIT.CHECKLIST_RENDER.key,
      'Formular geladen',
      {
        event_type: AUDIT.CHECKLIST_RENDER.category,
        session_id,
        pruefbereich_id
      },
      req.originalUrl,
      'Qualitaetsradar'
    );

    /* --------------------------------------------------
       🖥 Render
    -------------------------------------------------- */

    return res.render('form/fill', {
      layout: 'layout',
      title: `📝 Formular: ${kategorie.titel}`,
      fragen,
      kategorie,
      session_id,
      currentUserName: resolveUserName(req),
      csrfToken,
      cspNonce: res.locals?.cspNonce || '',
      user: req.tenantUser,
      checklist: null,
      escapeHtml
    });

  } catch (err) {
    console.error('[renderFormular] ❌', err.stack || err);

    return flashErrorAndRedirect(
      req,
      res,
      '❌ Fehler beim Laden des Formulars.',
      '/qualitaetsradar/form/start'
    );
  }
};