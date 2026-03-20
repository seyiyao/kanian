const statsExportService =
require('@qualitaetsradar-services/export/stats.export.service');
exports.exportPdf = async (req, res) => {
  try {

    const pdfPath =
      await statsExportService.generateStatsPdf({ req });

    return res.download(pdfPath, 'statistik.pdf');

  } catch (err) {
    console.error('[stats.exportPdf]', err);
    req.flash('error', 'Statistik-PDF konnte nicht erstellt werden.');
    return res.redirect('/qualitaetsradar/stats');
  }
};