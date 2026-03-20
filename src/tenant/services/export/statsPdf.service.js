// 📁 src/tenant/services/export/statsPdf.service.js
// --------------------------------------------------
// 📊 Statistik PDF Service
// Infrastruktur-Wrapper für Statistik-HTML
// --------------------------------------------------

const { renderPdf } = require('@utils/export/exportPdf.util');

/**
 * 📄 Statistik-PDF erzeugen
 */
async function exportStatsPdf({
  html,
  tenantSlug = 'defaultTenant',
  filename = 'statistik.pdf',
  landscape = false
}) {

  if (!html) {
    throw new Error('Statistik-PDF: HTML fehlt');
  }

  return await renderPdf({
    html,
    filename,
    tenantSlug,
    landscape
  });
}

module.exports = {
  exportStatsPdf
};