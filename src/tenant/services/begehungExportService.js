// 📁 src/tenant/services/begehungExportService.js
// --------------------------------------------------
// 🎯 Export Facade – Begehungen & Maßnahmen
// Zentraler Einstiegspunkt für Controller
// Keine Business-Logik, keine Infrastruktur!
// --------------------------------------------------

/* ================================
 * 📄 Session Exporte
 * ================================ */

const {
  exportSessionDetailCsv
} = require('./export/begehungSessionCsv.service');

const {
  exportResponsesMatrixExcel
} = require('./export/begehungMatrixExcel.service');

const {
  exportSessionDetailPdf
} = require('./export/begehungSessionDetailPdf.service');

const {
  exportSessionListPdf
} = require('./export/begehungSessionListPdf.service');

/* ================================
 * 📌 Maßnahmen Exporte
 * ================================ */

const {
  exportMassnahmenCsv
} = require('./export/massnahmenCsv.service');

const {
  exportMassnahmenPdf
} = require('./export/massnahmenPdf.service');

const {
  exportStatsPdf
} = require('./export/statsPdf.service');

/* ================================
 * 🚀 Exporte nach außen freigeben
 * ================================ */

module.exports = {

  // 🧾 Session
  exportSessionDetailCsv,
  exportResponsesMatrixExcel,
  exportSessionDetailPdf,
  exportSessionListPdf,

  // 📌 Maßnahmen
  exportMassnahmenCsv,
  exportMassnahmenPdf,

    // 📊 Statistik
    exportStatsPdf

};