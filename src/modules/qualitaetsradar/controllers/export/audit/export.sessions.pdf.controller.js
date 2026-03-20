const formularModel = require('../../../models/formular');
const begehungExportService = require('@tenant/services/begehungExportService');
const { isUUID } = require('@utils/type.utils');

// ==================================================
// 🔒 Guards (unverändert, SaaS-sicher)
// ==================================================
function ensurePgClient(req) {
  if (!req.pgClient) {
    const err = new Error('Datenbankverbindung fehlt (req.pgClient ist undefiniert).');
    err.code = 'NO_PG_CLIENT';
    throw err;
  }
}

function ensureAuthenticated(req) {
  if (!req.tenantUser) {
    const err = new Error('Nicht angemeldet.');
    err.code = 'NOT_AUTHENTICATED';
    throw err;
  }
}

// ==================================================
// 📤 PDF-Export ALLER Sessions (EXPORT-SICHT)
// ==================================================
exports.exportSessionsPdf = async (req, res) => {
  try {
    ensureAuthenticated(req);
    ensurePgClient(req);

    const { from, to } = req.query;

    // Kategorie optional, nur wenn UUID
    const kategorie = isUUID(req.query.kategorie)
      ? req.query.kategorie
      : null;

    // 🔥 WICHTIG:
    // Export nutzt bewusst KEINE Runtime-Hard-Rules
    const sessions =
      await formularModel.getSessionsForExport(
        req.pgClient,
        req.mandant_id,
        { from, to, kategorie }
      );

    if (!sessions || sessions.length === 0) {
      req.flash('info', 'Keine Sitzungen gefunden.');
      return res.redirect('/qualitaetsradar/stats');
    }

    // 🧾 PDF generieren
    const filePath =
    await begehungExportService.exportSessionListPdf(
      sessions,
      req.tenantSlug
    );

    return res.download(filePath, 'begehungen.pdf');

  } catch (err) {
    console.error('[exportSessionsPdf] ❌', err);

    if (err.code === 'NOT_AUTHENTICATED') {
      req.flash('error', 'Bitte melden Sie sich erneut an.');
      return res.redirect('/auth/login');
    }

    if (err.code === 'NO_PG_CLIENT') {
      req.flash('error', 'Datenbankverbindung nicht verfügbar.');
      return res.redirect('/qualitaetsradar/stats');
    }

    req.flash('error', 'Fehler beim PDF-Export.');
    return res.redirect('/qualitaetsradar/stats');
  }
};
