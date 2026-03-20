const { generateStatsPpt } =
  require('@qualitaetsradar-services/export/stats.export.service');

exports.exportPpt = async (req, res) => {
  if (!req.pgClient) {
    return res.status(500).send('DB Fehler');
  }

  try {
    if (req.query.tab !== 'operativ') {
      return res.status(403).render('error', {
        layout: 'layout',
        title: 'Nicht erlaubt',
        errorCode: 403,
        errorMessage: 'PowerPoint Export nur im Operativ-Tab verfügbar.'
      });
    }

    const buffer = await generateStatsPpt({
      pgClient: req.pgClient,
      mandant_id: req.mandant_id,
      query: req.query,
      mandantName: req.session?.user?.mandant_name || 'Mandant'
    });

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation'
    );

    res.setHeader(
      'Content-Disposition',
      'attachment; filename="statistik.pptx"'
    );

    res.end(buffer);

  } catch (err) {
    console.error('[stats.exportPpt]', err);
    res.redirect('/qualitaetsradar/stats');
  }
};