const formularModel = require('../../../models/formular');
const begehungExportService = require('@tenant/services/begehungExportService');
const { mapAnswer } = require('@utils/translate.util');
const { isUUID } = require('@utils/type.utils');
const { audit } = require('@utils/audit/audit.helper');
const AUDIT = require('@utils/audit/audit.actions');

// 🔒 Guards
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

// 📤 Excel-Matrix-Export (FILTER-KONSISTENT)
exports.exportMatrixExcel = async (req, res) => {
  try {
    ensureAuthenticated(req);
    ensurePgClient(req);

    const mandant_id = req.mandant_id;

    // -------------------------------
    // 🔎 Filter identisch zur Liste
    // -------------------------------
    const from = req.query.from || null;
    const to = req.query.to || null;

    const kategorie = isUUID(req.query.kategorie)
      ? req.query.kategorie
      : null;

    // -------------------------------
    // 📦 Sessions laden (ohne Pagination)
    // -------------------------------
    const sessions =
      await formularModel.getSessionsForExportSnapshot(
        req.pgClient,
        mandant_id,
        { from, to, kategorie }
      );

    if (!sessions || sessions.length === 0) {
      req.flash('info', 'Keine Daten für den Export gefunden.');
      return res.redirect('/qualitaetsradar/completed');
    }

    // -------------------------------
    // 🔐 Fachbereich Guard
    // -------------------------------
    const { assertFachbereichAccess } =
      require('@utils/rbac/fachbereich.guard');

    sessions.forEach(s => {
      if (s.pruefbereich_id) {
        assertFachbereichAccess(req.session.tenantUser, {
          uuid: s.pruefbereich_id
        });
      }
    });

    // -------------------------------
    // 🔥 Hard Limit (Big Data Schutz)
    // -------------------------------
    if (sessions.length > 1000) {
      req.flash('error', 'Zu viele Datensätze. Bitte Zeitraum filtern.');
      return res.redirect('/qualitaetsradar/completed');
    }

    // -------------------------------
    // 📥 Antworten laden
    // -------------------------------
    const sessionIds = sessions.map(s => s.uuid);

    const rawAntworten =
      await formularModel.getAntwortenBySessions(
        req.pgClient,
        mandant_id,
        sessionIds
      );

    const allAntworten = rawAntworten.map(a => ({
      session_id: a.session_id,
      pruefbereich: a.pruefbereich,
      frage_id: a.frage_id,
      frage: a.frage,
      antwort: mapAnswer(a.antwort),
      kommentar: a.kommentar || null
    }));

    // -------------------------------
    // 📝 Audit (Export mit Filter)
    // -------------------------------
    await audit(
    req.tenantUser,
      mandant_id,
      req.tenantSlug,
      AUDIT.CHECKLIST_EXPORT,
      'Matrix-Export durchgeführt',
      {
        filter: { from, to, kategorie },
        sessions: sessions.length
      },
      req.originalUrl
    );

    // -------------------------------
    // 📤 Export erzeugen
    // -------------------------------
    const filePath =
      await begehungExportService.exportResponsesMatrixExcel(
        sessions,
        allAntworten,
        req.tenantSlug
      );

    return res.download(filePath, 'begehungen_matrix.xlsx');

  } catch (err) {
    console.error('[exportMatrixExcel] ❌', err);

    if (err.code === 'NOT_AUTHENTICATED') {
      req.flash('error', 'Bitte melden Sie sich erneut an.');
      return res.redirect('/auth/login');
    }

    if (err.code === 'NO_PG_CLIENT') {
      req.flash('error', 'Datenbankverbindung nicht verfügbar.');
      return res.redirect('/qualitaetsradar');
    }

    req.flash('error', 'Fehler beim Matrix-Export.');
    return res.redirect('/qualitaetsradar/completed');
  }
};