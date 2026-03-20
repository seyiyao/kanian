const formularModel = require('../../../models/formular');
const begehungExportService = require('@tenant/services/begehungExportService');

// 🔒 Guards
function ensurePgClient(req) {
  if (!req.pgClient) throw new Error('req.pgClient missing');
}
function ensureAuthenticated(req) {
  if (!req.tenantUser) throw new Error('not authenticated');
}

// 📤 CSV-Export einer einzelnen Session
exports.exportSessionDetailCsv = async (req, res) => {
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
      begehungExportService.exportSessionDetailCsv(
        session,
        antworten,
        req.tenantSlug
      );

    return res.download(filePath, `sitzung_${session_id}.csv`);
  } catch (err) {
    console.error('[exportSessionDetailCsv] ❌', err);
    req.flash('error', 'Fehler beim CSV-Export der Sitzung.');
    return res.redirect('/qualitaetsradar');
  }
};
