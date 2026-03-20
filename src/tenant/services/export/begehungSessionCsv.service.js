const fs = require('fs');
const { generateCSV } = require('@utils/csvGenerator');
const { getTempExportPath } = require('@utils/export/exportPath.util');

/**
 * 📄 CSV Export – Detail einer Begehungssession
 */
async function exportSessionDetailCsv(
  session,
  antworten = [],
  tenantSlug = 'defaultTenant',
  filename
) {
  if (!session?.uuid) {
    throw new Error('❌ Session UUID fehlt für CSV Export');
  }

  const headers = ['Frage', 'Antwort', 'Kommentar'];

  const rows = antworten.map((a) => {
    let value = a.antwort;

    if (typeof value === 'string' && value.trim().startsWith('[')) {
      try {
        value = JSON.parse(value).join(', ');
      } catch {
        // fallback: original string
      }
    }

    if (Array.isArray(value)) {
      value = value.join(', ');
    }

    return {
      Frage: a.frage || '—',
      Antwort: value || '—',
      Kommentar: a.kommentar || '—'
    };
  });

  const csv = generateCSV(rows, headers, headers);

  const safeFilename =
    filename || `begehung-${session.uuid}.csv`;

  const exportPath = getTempExportPath(safeFilename, tenantSlug);

  fs.writeFileSync(exportPath, '\ufeff' + csv, 'utf8');

  return exportPath;
}

module.exports = {
  exportSessionDetailCsv
};