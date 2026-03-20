const { renderPdf } = require('@utils/export/exportPdf.util');
const { formatForExport } = require('@utils/date.util');

function mapSessions(rows = []) {
    return rows.map(s => ({
      durchfuehrung: formatForExport(s.durchfuehrung, true),
      pruefbereich_titel: s.kategorie_titel || '–',
      durchfuehrender_name: s.durchfuehrender_name || '–'
    }));
  }

async function exportSessionListPdf(rows, tenantSlug = 'defaultTenant') {

  const data = mapSessions(rows);

  const html = `
  <html lang="de">
  <head>
    <meta charset="UTF-8">
    <style>
      body { font-family: Arial, sans-serif; margin: 40px; color: #111; }
      h1 { color: #004080; margin-bottom: 20px; }
      table { width: 100%; border-collapse: collapse; font-size: 12px; }
      th, td { border: 1px solid #ccc; padding: 6px; text-align: left; }
      th { background-color: #f5f5f5; }
      tr:nth-child(even) { background: #fafafa; }
    </style>
  </head>
  <body>
    <h1>Sitzungsübersicht – Begehungen</h1>
    <p>Exportiert am: ${formatForExport(new Date(), true)}</p>

    <table>
      <thead>
        <tr>
          <th>Datum</th>
          <th>Prüfbereich</th>
          <th>Durchführer</th>
        </tr>
      </thead>
      <tbody>
        ${data.map(row => `
          <tr>
            <td>${row.durchfuehrung}</td>
            <td>${row.pruefbereich_titel}</td>
            <td>${row.durchfuehrender_name}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  </body>
  </html>
  `;

  return await renderPdf({
    html,
    filename: 'begehungen.pdf',
    tenantSlug,
    landscape: true
  });
}

module.exports = {
  exportSessionListPdf
};