const begehungExportService =
  require('@tenant/services/begehungExportService');

const {
  buildStatsExportData
} = require('./stats.export.data.service');

const { renderChart } =
  require('./chart.builder.util');


// =====================================================
// 📄 PDF EXPORT
// =====================================================

async function generateStatsPdf({ req }) {

  if (!req?.pgClient) throw new Error('pgClient missing');
  if (!req?.session?.user) throw new Error('not authenticated');

  const mandant_id =
    req.session.tenantUser.mandant_id || req.mandant_id;

  const viewData =
    await buildStatsExportData({
      pgClient: req.pgClient,
      mandant_id,
      query: req.query
    });

  // 🔥 HIER Chart erzeugen (nicht im Data-Service!)
  let sessionChartImg = null;

  if (
    viewData.includeOperativ &&
    viewData.sessionStats?.length > 0
  ) {
    const buffer = await renderChart({
      type: 'line',
      data: {
        labels: viewData.sessionStats.map(r =>
          new Date(r.monat).toLocaleDateString('de-DE', {
            month: 'short',
            year: 'numeric'
          })
        ),
        datasets: [{
          data: viewData.sessionStats.map(r => r.anzahl),
          borderColor: '#1a73e8',
          backgroundColor: 'rgba(26,115,232,0.15)',
          fill: true,
          tension: 0.3
        }]
      },
      options: {
        plugins: { legend: { display: false } }
      }
    });

    sessionChartImg =
      `data:image/png;base64,${buffer.toString('base64')}`;
  }

  const html = await new Promise((resolve, reject) => {

    req.app.render(
      'stats/stats-export',
      {
        layout: 'pdf',
        ...viewData,
        sessionChartImg,
        fragenCharts: []   // 🔥 IMMER definiert (Enterprise Safe)
      },
      (err, html) => {
        if (err) return reject(err);
        resolve(html);
      }
    );

  });

  return await begehungExportService.exportStatsPdf({
    html,
    tenantSlug: req.tenantSlug,
    filename: 'statistik.pdf'
  });
}

const { buildPpt } =
  require('./ppt.builder.service');

const { deriveKpis } =
  require('../kpi/kpi.export.util');

async function generateStatsPpt({
  pgClient,
  mandant_id,
  query
}) {

  const data =
    await buildStatsExportData({
      pgClient,
      mandant_id,
      query
    });

  const kpis =
    deriveKpis({
      massnahmenStats: data.massnahmenStats,
      executiveKpis: data.executiveKpis
    });

  const ppt =
    await buildPpt({
      ...data,
      kpis,
      periodText: 'Gesamt',
      filterText: '',
      exportDate: new Date().toLocaleString('de-DE')
    });

  return ppt.write('nodebuffer');
}
module.exports = {
  generateStatsPdf,
  generateStatsPpt
};