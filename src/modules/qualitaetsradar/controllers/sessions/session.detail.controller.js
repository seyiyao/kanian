// 📁 src/modules/qualitaetsradar/controllers/sessions/session.detail.controller.js

const { formular: formularModel } = require('../../models');
const escapeHtml = require('escape-html');
const { audit } = require('@utils/audit/audit.helper');
const AUDIT = require('@utils/audit/audit.actions');
const { flashErrorAndRedirect } = require('@utils/flash');
const { mapAnswer } = require('@utils/translate.util');

/* --------------------------------------------------
   🔒 Guards
-------------------------------------------------- */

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

function isUuid(v) {
  return typeof v === 'string' &&
    /^[0-9a-fA-F-]{36}$/.test(v);
}

/* --------------------------------------------------
   📄 SESSION DETAIL (B2B2 SAFE)
-------------------------------------------------- */

exports.sessionDetail = async (req, res) => {

  try {

    ensureAuthenticated(req);
    ensurePgClient(req);

    console.log('➡ SESSION DETAIL CONTROLLER ERREICHT');
    console.log('UUID:', req.params?.uuid);

    const sessionId = String(
      req.params?.uuid || ''
    ).trim();

    if (!isUuid(sessionId)) {

      return flashErrorAndRedirect(
        req,
        res,
        '❌ Ungültige Sitzungs-ID.',
        '/qualitaetsradar'
      );

    }

    const user = req.session.tenantUser;
    const b = user?.begehungen;
    
    const themes =
      b?.role === 'expert' &&
      Array.isArray(b.themes) &&
      b.themes.length > 0
        ? b.themes
        : null;

    const { session, antworten } =
  await formularModel.getSessionDetail(
    req.pgClient,
    req.mandant_id,
    themes,
    sessionId
  );

    /* --------------------------------------------------
       🔐 B2B2 HARD GUARANTEES
    -------------------------------------------------- */

    if (!session) {

      return flashErrorAndRedirect(
        req,
        res,
        '❌ Sitzung nicht gefunden.',
        '/qualitaetsradar'
      );

    }

    if (session.mandant_id !== req.mandant_id) {

      return flashErrorAndRedirect(
        req,
        res,
        '❌ Zugriff verweigert.',
        '/qualitaetsradar'
      );

    }

    /* --------------------------------------------------
       📋 Maßnahmen laden
    -------------------------------------------------- */

    const massnahmenRes = await req.pgClient.query(
`
SELECT
  m.*,
  COALESCE(sf.daten->>'frage','[Frage nicht mehr vorhanden]') AS frage,
  pb.titel AS kategorie_titel
FROM begehungen_massnahmen m
LEFT JOIN begehungen_session_fragen sf
  ON sf.frage_uuid = m.frage_id
LEFT JOIN begehungen_pruefbereiche pb
  ON pb.uuid = (sf.daten->>'pruefbereich_id')::uuid
WHERE m.session_id = $1
AND m.mandant_id = $2
ORDER BY m.erstellt_am DESC
`,
      [sessionId, req.mandant_id]
    );

    /* --------------------------------------------------
       📅 Titel
    -------------------------------------------------- */

    const dateTitle = session.durchfuehrung
      ? new Date(session.durchfuehrung)
          .toLocaleDateString('de-DE')
      : 'ohne Datum';

    /* --------------------------------------------------
       🧾 Audit
    -------------------------------------------------- */

    await audit(
      req.tenantUser,
      req.mandant_id,
      req.tenantSlug,
      AUDIT.CHECKLIST_DETAIL.key,
      `Session ${sessionId} angezeigt`,
      {
        event_type: AUDIT.CHECKLIST_DETAIL.category,
        session_id: sessionId
      },
      req.originalUrl,
      'Qualitaetsradar'
    );

    /* --------------------------------------------------
       🖥 Render
    -------------------------------------------------- */

    return res.render(
      'sessions/session-detail',
      {
        layout: 'layout',
        title: `🧾 Sitzung vom ${dateTitle}`,
        session,
        antworten,
        massnahmen: massnahmenRes.rows,
        user: req.tenantUser,
        checklist: null,
        escapeHtml,
        mapAnswer,
        cspNonce: res.locals?.cspNonce || ''
      }
    );

  } catch (err) {

    console.error(
      '[session.detail] ❌',
      err.stack || err
    );

    return flashErrorAndRedirect(
      req,
      res,
      '❌ Fehler beim Laden der Sitzung.',
      '/qualitaetsradar'
    );

  }

};