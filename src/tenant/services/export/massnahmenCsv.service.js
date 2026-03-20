const fs = require('fs');
const { generateCSV } = require('@utils/csvGenerator');
const { getTempExportPath } = require('@utils/export/exportPath.util');
const { formatForExport } = require('@utils/date.util');

/**
 * 📄 CSV Export – Maßnahmen (Enterprise korrekt)
 */
async function exportMassnahmenCsv(
  massnahmen = [],
  tenantSlug = 'defaultTenant',
  filename = 'massnahmen.csv',
  meta = {}
) {

  const exportPath = getTempExportPath(filename, tenantSlug);
  let output = '';

  const hasFilter = Boolean(meta?.filter?.pruefbereich);

  // ============================
  // 🔹 META BLOCK
  // ============================

  if (meta?.exportedAt) {
    output += `Exportiert am: ${formatForExport(meta.exportedAt, true)}\n`;
  }

  if (meta?.filter) {
    output += `Filter Von: ${meta.filter.from || '–'}\n`;
    output += `Filter Bis: ${meta.filter.to || '–'}\n`;
    output += `Filter Prüfbereich: ${meta.filter.pruefbereich || 'Alle'}\n`;
  }

  output += '\n';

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

  const buildRows = (data) =>
    data.map((m) => ({
      Frage: m.frage || '–',
      Beschreibung: m.beschreibung || '–',
      Maßnahme: m.massnahme_text || '–',
      Sitzung: formatForExport(m.durchfuehrung, false),
      Status: m.ticket_status_label || '–',
      'Ticket-Nr': m.ticket_nr || '–',
      'Fällig am': formatForExport(m.due_date, false),
      Überfällig: m.overdue ? 'Ja' : 'Nein'
    }));

  // ============================
  // 🔹 MIT FILTER → KEINE GRUPPE
  // ============================

  if (hasFilter) {

    const rows = buildRows(massnahmen);
    output += generateCSV(rows, headers, headers);
  }

  // ============================
  // 🔹 OHNE FILTER → GRUPPIEREN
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

      output += `\n==== Prüfbereich: ${key} ====\n\n`;

      const rows = buildRows(grouped[key]);
      output += generateCSV(rows, headers, headers);
      output += '\n';
    }
  }

  fs.writeFileSync(
    exportPath,
    '\ufeff' + output,
    'utf8'
  );

  return exportPath;
}

module.exports = {
  exportMassnahmenCsv
};