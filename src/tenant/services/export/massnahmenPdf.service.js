const { renderPdf } = require('@utils/export/exportPdf.util');
const { formatForExport } = require('@utils/date.util');

/**
 * 📄 PDF Export – Maßnahmen (Enterprise Gruppiert, sauber)
 */
async function exportMassnahmenPdf(
  massnahmen = [],
  tenantSlug = 'defaultTenant',
  filename = 'massnahmen.pdf',
  meta = {}
) {

  const headers = [
    'Frage',
    'Beschreibung',
    'Maßnahme',
    'Sitzung',
    'Status',
    'Ticket-Nr',
    'Fällig am',
    'Überfällig'
  ];

  let content = '';

  // ============================
  // 🔹 MIT FILTER → EINFACH
  // ============================

  if (meta?.filter?.pruefbereich) {

    content += `<h2>Prüfbereich: ${escapeHtml(meta.filter.pruefbereich)}</h2>`;
    content += buildTable(massnahmen, headers);
  }

  // ============================
  // 🔹 OHNE FILTER → GRUPPIERT
  // ============================

  else {

    const grouped = {};

    for (const m of massnahmen) {
      const key = m.pruefbereich || '—';
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(m);
    }

    const sortedKeys = Object.keys(grouped).sort();

    for (const key of sortedKeys) {

      const sortedData = grouped[key]
        .sort((a, b) => new Date(b.durchfuehrung) - new Date(a.durchfuehrung));

      content += `<h2 style="margin-top:30px;">Prüfbereich: ${escapeHtml(key)}</h2>`;
      content += buildTable(sortedData, headers);
    }
  }

  const html = `
  <html lang="de">
  <head>
    <meta charset="UTF-8">
    <style>
      body { font-family: Arial, sans-serif; margin: 40px; }
      h1 { color: #004080; }
      h2 { color: #333; }
      table { width: 100%; border-collapse: collapse; font-size: 11px; margin-bottom: 25px; }
      th, td { border: 1px solid #ccc; padding: 5px; text-align: left; }
      th { background-color: #f5f5f5; }
      .overdue { background: #dc3545; color: #fff; text-align:center; }
      .not-overdue { background: #198754; color:#fff; text-align:center; }
    </style>
  </head>
  <body>

    <h1>Freigegebene Maßnahmen</h1>
    <p>Exportiert am: ${formatForExport(new Date(), true)}</p>
    <p>Filter Prüfbereich: ${meta?.filter?.pruefbereich || 'Alle'}</p>

    ${content}

  </body>
  </html>
  `;

  return await renderPdf({
    html,
    filename,
    tenantSlug,
    landscape: true
  });
}

/* ============================= */

function buildTable(data, headers) {

  return `
    <table>
      <thead>
        <tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr>
      </thead>
      <tbody>
        ${data.map(m => `
          <tr>
            <td>${escapeHtml(m.frage)}</td>
            <td>${escapeHtml(m.beschreibung)}</td>
            <td>${escapeHtml(m.massnahme_text)}</td>
            <td>${formatForExport(m.durchfuehrung, false)}</td>
            <td>${escapeHtml(m.ticket_status_label)}</td>
            <td>${escapeHtml(m.ticket_nr)}</td>
            <td>${formatForExport(m.due_date, false)}</td>
            <td class="${m.overdue ? 'overdue' : 'not-overdue'}">
              ${m.overdue ? 'Ja' : 'Nein'}
            </td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

/* ============================= */

function escapeHtml(value) {
  if (!value) return '–';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

module.exports = {
  exportMassnahmenPdf
};