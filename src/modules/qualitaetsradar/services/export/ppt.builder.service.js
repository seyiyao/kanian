const PptxGenJS = require('pptxgenjs');
const { renderChart, colorForLabel } = require('./chart.builder.util');
const translate = require('@utils/translate.util');

const COLORS = {
  primary: '0d6efd',
  secondary: '6c757d'
};

async function buildPpt({
  antwortStats = [],
  sessionStats = [],
  massnahmenStats = [],
  kpis = {},
  periodText = 'Gesamt',
  filterText = '',
  exportDate
}) {

  const pptx = new PptxGenJS();

  /* =====================================================
     TITELFOLIE – ENTERPRISE CLEAN
  ===================================================== */

  let slide = pptx.addSlide();

  slide.addText('Begehungs-Statistiken', {
    x: 0.8,
    y: 1.2,
    fontSize: 36,
    bold: true,
    color: COLORS.primary
  });

  slide.addText('Einrichtung:', {
    x: 0.8,
    y: 2.4,
    fontSize: 16,
    bold: true,
    color: COLORS.secondary
  });

  slide.addText('_________________________________________', {
    x: 2.3,
    y: 2.4,
    fontSize: 16,
    color: COLORS.secondary
  });

  slide.addText(`Exportiert am: ${exportDate}`, {
    x: 0.8,
    y: 3.1,
    fontSize: 14,
    color: COLORS.secondary
  });

  /* =====================================================
     BEGEHUNGEN PRO MONAT
  ===================================================== */

  if (sessionStats.length > 0) {

    slide = pptx.addSlide();

    slide.addText('Begehungen pro Monat', {
      x: 0.5,
      y: 0.5,
      fontSize: 22,
      bold: true,
      color: COLORS.primary
    });

    const chartConfig = {
      type: 'line',
      data: {
        labels: sessionStats.map(r =>
          new Date(r.monat).toLocaleDateString('de-DE', {
            month: 'short',
            year: 'numeric'
          })
        ),
        datasets: [{
          data: sessionStats.map(r => r.anzahl),
          borderColor: '#1a73e8',
          backgroundColor: 'rgba(26,115,232,0.2)',
          fill: true,
          tension: 0.3
        }]
      },
      options: { plugins: { legend: { display: false } } }
    };

    const img = await renderChart(chartConfig, 900, 400);

    slide.addImage({
      data: 'data:image/png;base64,' + img.toString('base64'),
      x: 0.5,
      y: 1.2,
      w: 9,
      h: 4.5
    });
  }

 /* =====================================================
   MASSNAHMEN TABELLE + EXECUTIVE KPI
===================================================== */

if (massnahmenStats.length > 0) {

    slide = pptx.addSlide();
  
    slide.addText('Maßnahmen – Übersicht', {
      x: 0.5,
      y: 0.5,
      fontSize: 22,
      bold: true,
      color: COLORS.primary
    });
  
    // 🔹 Executive KPI rechts oben integriert
    slide.addText('Offene Maßnahmen', {
      x: 7.2,
      y: 0.6,
      fontSize: 12,
      color: COLORS.secondary
    });
  
    slide.addText(String(kpis.openFromStats || 0), {
      x: 7.2,
      y: 0.95,
      fontSize: 26,
      bold: true
    });
  
    const rows = [
      ['Prüfbereich', 'Offen', 'Erledigt', 'Ø Dauer', 'Überfällig'],
      ...massnahmenStats.map(stat => [
        stat.kategorie || '—',
        String(stat.offene_massnahmen),
        String(stat.erledigte_massnahmen),
        String(stat.avg_bearbeitungszeit_tage || '–'),
        String(stat.overdue || 0)
      ])
    ];
  
    slide.addTable(rows, {
      x: 0.5,
      y: 1.2,
      w: 9
    });
  }
  
  /* =====================================================
     ANTWORT-CHARTS (2 pro Slide)
  ===================================================== */

  const grouped = {};

  antwortStats.forEach(r => {
    const pb = r.pruefbereich || 'Ohne Prüfbereich';
    if (!grouped[pb]) grouped[pb] = {};
    if (!grouped[pb][r.frage]) grouped[pb][r.frage] = [];
    grouped[pb][r.frage].push(r);
  });

  for (const [pruefbereich, fragen] of Object.entries(grouped)) {

    const entries = Object.entries(fragen);

    for (let i = 0; i < entries.length; i += 2) {

      slide = pptx.addSlide();

      slide.addText(`Prüfbereich: ${pruefbereich}`, {
        x: 0.5,
        y: 0.3,
        fontSize: 18,
        bold: true,
        color: COLORS.primary
      });

      for (let j = 0; j < 2 && i + j < entries.length; j++) {

        const [frage, rows] = entries[i + j];

        const counts = {};

        rows.forEach(r => {
          const label = translate.mapAnswer(r.antwort);
          counts[label] = (counts[label] || 0) + r.anzahl;
        });

        const labels = Object.keys(counts);
        const values = Object.values(counts);

        if (!labels.length) continue;

        const chartConfig = {
          type: labels.length <= 6 ? 'pie' : 'bar',
          data: {
            labels,
            datasets: [{
              data: values,
              backgroundColor:
                labels.map((l, idx) =>
                  colorForLabel(l, idx))
            }]
          }
        };

        const img = await renderChart(chartConfig, 400, 300);

        slide.addText(frage, {
          x: j === 0 ? 0.5 : 5.0,
          y: 0.9,
          w: 4.5,
          fontSize: 12,
          bold: true
        });

        slide.addImage({
          data: 'data:image/png;base64,' + img.toString('base64'),
          x: j === 0 ? 0.5 : 5.0,
          y: 1.4,
          w: 4.5,
          h: 3
        });
      }
    }
  }

  /* =====================================================
     FOOTER
  ===================================================== */

  pptx.slides.forEach((s, idx) => {
    s.addText(
      `${exportDate} | Folie ${idx + 1}/${pptx.slides.length}`,
      {
        x: 0.5,
        y: 6.8,
        fontSize: 10,
        color: COLORS.secondary
      }
    );
  });

  return pptx;
}

module.exports = {
  buildPpt
};