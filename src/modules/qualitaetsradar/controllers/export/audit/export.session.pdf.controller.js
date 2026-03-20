const formularModel = require('../../../models/formular');
const { exportSessionDetailPdf } =
  require('@tenant/services/export/begehungSessionDetailPdf.service');

// 🔒 Guards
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

// 📤 PDF-Export EINER einzelnen Session
exports.exportSessionDetailPdf = async (req, res) => {
  try {
    ensureAuthenticated(req);
    ensurePgClient(req);

    const session_id = (req.params?.uuid || '').trim();

    const { session, antworten } =
    await formularModel.getSessionDetail(
      req.pgClient,
      req.mandant_id,
      null,
      session_id
    );
    
    if (!session) {
      req.flash('error', 'Sitzung nicht gefunden.');
      return res.redirect('/qualitaetsradar');
    }

const filePath =
  await exportSessionDetailPdf(
        session,
        antworten,
        req.tenantSlug
      );

    return res.download(filePath, `sitzung_${session_id}.pdf`);
  } catch (err) {
    console.error('[exportSessionDetailPdf] ❌', err);
    req.flash('error', 'Fehler beim PDF-Export der Sitzung.');
    return res.redirect('/qualitaetsradar');
  }
};
