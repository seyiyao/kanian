// 📄 src/utils/pdfEnterpriseGenerator.js
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');

/**
 * Professioneller PDF-Generator für Wartungsübersicht
 * @param {Array<Object>} data - Wartungsdaten
 * @param {string} outputPath - Zielpfad für PDF
 * @param {string} title - Titel
 * @param {string} logoUrl - Logo (optional)
 */
exports.generateEnterpriseKpiPdf = async (
  data,
  outputPath,
  title = 'Wartungsübersicht',
  logoUrl = 'https://kanian.app/assets/logo.svg'
) => {
  const escape = (s) => String(s ?? '-')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  const createdAt = new Date().toLocaleDateString('de-DE');

  // Gruppiere nach Techniker (fallback auf Status)
  const grouped = {};
  for (const row of data) {
    const key = row.techniker || row.status || 'Allgemein';
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(row);
  }

  const sections = Object.keys(grouped);

  const html = `
<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="UTF-8">
  <title>${escape(title)}</title>
  <style>
    body { font-family: Arial, sans-serif; font-size: 11px; color: #222; margin: 40px; }
    header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 40px; }
    header img { height: 50px; }
    h1 { font-size: 24px; color: #004080; margin: 0; }
    h2 { font-size: 18px; color: #004080; margin-top: 50px; margin-bottom: 10px; }
    table { width: 100%; border-collapse: collapse; margin-top: 10px; }
    th, td { border: 1px solid #ccc; padding: 6px; text-align: left; vertical-align: top; word-break: break-word; }
    th { background-color: #f0f0f0; }
    tr:nth-child(even) { background-color: #fafafa; }
    .page-break { page-break-before: always; }
    footer { position: fixed; bottom: 20px; left: 40px; right: 40px; font-size: 10px; color: #777; display: flex; justify-content: space-between; }
  </style>
</head>
<body>

<header>
  <h1>${escape(title)}</h1>
  <img src="${logoUrl}" alt="Logo">
</header>

<h3>Erstellt am: ${createdAt}</h3>
<h3>Inhaltsverzeichnis:</h3>
<ul>
  ${sections.map((s, i) => `<li>${i + 1}. ${escape(s)}</li>`).join('')}
</ul>

<div class="page-break"></div>

${sections.map((section, i) => {
  const rows = grouped[section];
  const headers = Object.keys(rows[0] || {});

  return `
    <h2>${escape(section)}</h2>
    <table>
      <thead>
        <tr>${headers.map(h => `<th>${escape(h)}</th>`).join('')}</tr>
      </thead>
      <tbody>
        ${rows.map(row => `
          <tr>${headers.map(h => `<td>${escape(row[h])}</td>`).join('')}</tr>
        `).join('')}
      </tbody>
    </table>
    ${i < sections.length - 1 ? '<div class="page-break"></div>' : ''}
  `;
}).join('')}

<footer>
  <div>Erstellt am: ${createdAt}</div>
  <div>Seite <span class="pageNumber"></span> von <span class="totalPages"></span></div>
</footer>

</body>
</html>
`;

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });

  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'networkidle0' });

  await page.pdf({
    path: outputPath,
    format: 'A4',
    landscape: true,
    margin: { top: '60px', bottom: '60px', left: '40px', right: '40px' },
    displayHeaderFooter: true,
    headerTemplate: '<span></span>',
    footerTemplate: `
      <div style="font-size:10px;width:100%;text-align:center;color:#777;">
        Seite <span class="pageNumber"></span> von <span class="totalPages"></span>
      </div>
    `
  });

  await browser.close();
};
