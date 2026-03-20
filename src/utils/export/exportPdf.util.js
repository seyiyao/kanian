const puppeteer = require('puppeteer');
const { getTempExportPath } = require('./exportPath.util');

async function renderPdf({
  html,
  filename,
  tenantSlug = 'defaultTenant',
  landscape = false,
  margin = { top: '40px', bottom: '40px', left: '40px', right: '40px' }
}) {

  if (!html) throw new Error('❌ HTML für PDF fehlt');
  if (!filename) throw new Error('❌ Filename fehlt');

  const exportPath = getTempExportPath(filename, tenantSlug);

  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'networkidle0' });

  await page.pdf({
    path: exportPath,
    format: 'A4',
    landscape,
    margin
  });

  await browser.close();

  return exportPath;
}

module.exports = {
  renderPdf
};