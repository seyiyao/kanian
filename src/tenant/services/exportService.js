// 📦 Zentrale Export-Funktionalität für Tickets & Co.
const fs = require('fs');
const path = require('path');
const { generateCSV } = require('../../utils/csvGenerator');
const puppeteer = require('puppeteer');
const os = require('os');

// 📂 Temp-Export-Pfad pro Tenant
function getTempExportPath(filename, tenantSlug = 'defaultTenant') {
  const dir = path.join(os.tmpdir(), 'kanian_exports', tenantSlug);
  fs.mkdirSync(dir, { recursive: true });
  return path.join(dir, filename);
}

// -----------------------------------------------------
// 🔍 Date-Helper
// -----------------------------------------------------
function parseDate(value) {
  if (!value) return null;
  if (value instanceof Date) return value;
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value)) {
    return new Date(value.replace(' ', 'T'));
  }
  return new Date(value);
}
function formatDateTime(value) {
  const d = parseDate(value);
  return d && !isNaN(d.getTime()) ? d.toLocaleString('de-DE') : '';
}
function formatDate(value) {
  const d = parseDate(value);
  return d && !isNaN(d.getTime()) ? d.toLocaleDateString('de-DE') : '';
}

// -----------------------------------------------------
// 🔍 Status/Urgency Mapper
// -----------------------------------------------------
function mapTicketStatus(status) {
  const map = {
    open: 'Offen',
    in_progress: 'In Bearbeitung',
    on_hold: 'Wartend',
    review: 'In Prüfung',
    closed: 'Erledigt',
  };
  return map[status] || status || '–';
}
function mapUrgency(urgency) {
  const map = { low: 'Niedrig', medium: 'Mittel', high: 'Hoch' };
  return map[urgency] || urgency || '–';
}

// 📦 Einzel-Export (Detailansicht PDF)
exports.exportDetailToPdf = async (
  ticket,
  filename = 'ticket-detail.pdf',
  title = 'Ticket Detail',
  tenantSlug = null
) => {

  const escape = (s) =>
    String(s ?? '-')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const tenant = ticket.tenant_slug || tenantSlug || 'defaultTenant';
  const exportPath = getTempExportPath(filename, tenant);

  // 🔹 Attachments sauber normalisieren
  const normalizedAttachments = (ticket.attachments || []).map(a => {
    const fileName = a.originalname || a.filename || '-';

    const mime =
      a.file_mime ||
      (fileName.includes('.')
        ? fileName.split('.').pop().toLowerCase()
        : '-');

        const uploaded = a.uploaded_at || null;


    return {
      fileName,
      mime,
      uploaded
    };
  });

  const attachmentsHtml = normalizedAttachments.length
    ? `
      <h3>Anhänge</h3>
      <table style="width:100%; border-collapse: collapse; font-size:12px;">
        <thead>
          <tr>
            <th style="border:1px solid #ccc; padding:6px;">Dateiname</th>
            <th style="border:1px solid #ccc; padding:6px;">Dateityp</th>
            <th style="border:1px solid #ccc; padding:6px;">Hochgeladen am</th>
          </tr>
        </thead>
        <tbody>
          ${normalizedAttachments.map(a => `
            <tr>
              <td style="border:1px solid #ccc; padding:6px;">
                ${escape(a.fileName)}
              </td>
              <td style="border:1px solid #ccc; padding:6px;">
                ${escape(a.mime)}
              </td>
              <td style="border:1px solid #ccc; padding:6px;">
                ${a.uploaded ? escape(formatDateTime(a.uploaded)) : '-'}
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `
    : '<p><em>Keine Anhänge vorhanden</em></p>';

  const html = `
  <html lang="de">
    <head>
      <meta charset="UTF-8">
      <style>
        body { font-family: Arial, sans-serif; margin: 40px; color: #111; }
        h1 { color: #004080; margin-bottom: 20px; }
        .meta p { margin: 4px 0; }
      </style>
    </head>
  <body>

    <div style="font-size:12px; color:#555; margin-bottom:20px;">
      <strong>Mandant:</strong> ${escape(tenant)}<br>
      <strong>Exportiert am:</strong> ${new Date().toLocaleString('de-DE')}<br>
      <strong>Dokument:</strong> Erstellt mit Kanian
    </div>

    <h1>${escape(title)}</h1>

    <div class="meta">
      <p><strong>Ticket-Nr.:</strong> ${escape(ticket.ticket_nr || ticket.id)}</p>
      <p><strong>Titel:</strong> ${escape(ticket.title)}</p>
      <p><strong>Ort:</strong> ${escape(ticket.location)}</p>
      <p><strong>Beschreibung:</strong> ${escape(ticket.comment || ticket.description)}</p>
      <p><strong>Status:</strong> ${escape(mapTicketStatus(ticket.status))}</p>
      <p><strong>Priorität:</strong> ${escape(mapUrgency(ticket.urgency))}</p>
      <p><strong>Team:</strong> ${escape(ticket.assignee_team_name)}</p>
      <p><strong>Bearbeiter:</strong> ${escape(ticket.assignee_name)}</p>
      <p><strong>Erstellt am:</strong> ${escape(formatDateTime(ticket.erstellt_am || ticket.created_at))}</p>
      <p><strong>Fällig am:</strong> ${ticket.due_date ? escape(formatDate(ticket.due_date)) : '-'}</p>
    </div>

    ${attachmentsHtml}

  </body>
  </html>`;

  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'networkidle0' });
  await page.pdf({ path: exportPath, format: 'A4' });
  await browser.close();

  return exportPath;
};


// -----------------------------------------------------
// 📤 CSV-Export für Listen
// -----------------------------------------------------
const TICKET_EXPORT_FIELDS = [
  { key: 'ticket_nr', label: 'Ticket-Nr.' },
  { key: 'title', label: 'Titel' },
  { key: 'location', label: 'Ort' },
  { key: 'description', label: 'Beschreibung' },
  { key: 'urgency', label: 'Priorität' },
  { key: 'status', label: 'Status' },
  { key: 'assignee_team_name', label: 'Team' },
  { key: 'assignee_name', label: 'Bearbeiter' },
  { key: 'source_label', label: 'Quelle' },
  { key: 'created_at', label: 'Erstellt am' },
  { key: 'updated_at', label: 'Geändert am' },
  { key: 'due_date', label: 'Fällig am' },
  { key: 'tags', label: 'Tags' },
];

function mapSourceLabel(type) {
  switch (type) {
    case 'cleaning_log':
      return 'Reinigung';
    case 'wartung':
      return 'Wartung';
    case 'incident':
      return 'Vorfall';
    case 'complaint':
      return 'Reklamation';
    case 'bestellung':
      return 'Bestellung';
    default:
      return '–';
  }
}

function mapTicketsForExport(tickets = []) {
  return tickets.map((t) => ({
    ticket_nr: t.ticket_nr || t.id,
    title: t.title || '',
    location: t.location || '',
    description: t.description || '',
    urgency: mapUrgency(t.urgency),
    status: mapTicketStatus(t.status),
    assignee_team_name: t.assignee_team_name || '',
    assignee_name: t.assignee_name || '',
    source_label: mapSourceLabel(t.source_type),
    created_at: formatDateTime(t.created_at),
    updated_at: formatDateTime(t.updated_at),
    due_date: formatDate(t.due_date),
    tags: Array.isArray(t.tags) ? t.tags.join(', ') : '',
  }));
}

// 👉 CSV-Export
// 👉 CSV-Export (Tickets)
exports.exportListToCsv = (
  data,
  filename = 'tickets.csv',
  tenantSlug = 'defaultTenant'
) => {
  const csv = generateCSV(
    mapTicketsForExport(data),
    TICKET_EXPORT_FIELDS.map((f) => f.key),
    TICKET_EXPORT_FIELDS.map((f) => f.label)
  );

  const exportPath = getTempExportPath(filename, tenantSlug);

  // BOM \ufeff für Excel-Kompatibilität
  fs.writeFileSync(exportPath, '\ufeff' + csv, 'utf8');
  console.log('[exportListToCsv] ✅ Export abgeschlossen:', exportPath);

  return exportPath;
};

// 🔁 Backward-Compatibility Alias (nichts bricht)
exports.exportListToExcel = exports.exportListToCsv;


// 👉 PDF-Export
exports.exportListToPdf = async (
  data,
  filename = 'tickets.pdf',
  title = 'Tickets',
  tenantSlug = 'defaultTenant'
) => {
  // 📂 Exporte pro Tenant isolieren
const exportPath = getTempExportPath(filename, tenantSlug);

  const mapped = mapTicketsForExport(data);
  const headers = TICKET_EXPORT_FIELDS.map((f) => f.label);
  const keys = TICKET_EXPORT_FIELDS.map((f) => f.key);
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
  
    <!-- 📄 Rechtlicher Export-Header -->
    <div style="font-size:12px; color:#555; margin-bottom:20px;">
      <strong>Mandant:</strong> ${tenantSlug}<br>
      <strong>Exportiert am:</strong> ${new Date().toLocaleString('de-DE')}<br>
      <strong>Dokument:</strong> Erstellt mit Kanian
    </div>
  
    <h1>${title}</h1>
  
    <table>
      <thead>
        <tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr>
      </thead>
      <tbody>
        ${mapped.map(row =>
          `<tr>${keys.map(k => `<td>${row[k] || ''}</td>`).join('')}</tr>`
        ).join('')}
      </tbody>
    </table>
  
  </body>
  </html>`;

  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'networkidle0' });
  await page.pdf({ path: exportPath, format: 'A4', landscape: true });
  await browser.close();

  console.log('[exportListToPdf] ✅ Export abgeschlossen:', exportPath);
  return exportPath;
};

// -----------------------------------------------------
// 📤 GENERISCHE EXPORT-FUNKTIONEN für beliebige Module
// -----------------------------------------------------

/**
 * CSV-Export (generisch)
 * @param {Array} rows - Array von Objekten (DB-Zeilen)
 * @param {Array} fields - [{ key, label }]
 * @param {string} filename
 */
// 👉 Generischer CSV-Export
exports.exportGenericCsv = (
  rows,
  fields,
  filename = 'export.csv',
  tenantSlug = 'defaultTenant'
) => {
  const csv = generateCSV(
    rows,
    fields.map((f) => f.key),
    fields.map((f) => f.label)
  );

  // 📂 Exporte pro Tenant isolieren
const exportPath = getTempExportPath(filename, tenantSlug);

  // BOM \ufeff für Excel
  fs.writeFileSync(exportPath, '\ufeff' + csv, 'utf8');

  console.log('[exportGenericCsv] ✅ Export abgeschlossen:', exportPath);
  return exportPath;
};

/**
 * PDF-Export (generisch)
 * @param {Array} rows - Array von Objekten (DB-Zeilen)
 * @param {Array} fields - [{ key, label }]
 * @param {string} filename
 * @param {string} title - Überschrift im PDF
 * @param {string} tenantSlug - Slug des Tenants
 */
exports.exportGenericPdf = async (
  rows,
  fields,
  filename = 'export.pdf',
  title = 'Export',
  tenantSlug = 'defaultTenant'   // 🆕 Parameter
) => {
  // 📂 Exporte pro Tenant isolieren
const exportPath = getTempExportPath(filename, tenantSlug);

  const headers = fields.map((f) => f.label);
  const keys = fields.map((f) => f.key);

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
    <h1>${title}</h1>
    <p>Erstellt am: ${new Date().toLocaleString('de-DE')}</p>
    <table>
      <thead>
        <tr>${headers.map((h) => `<th>${h}</th>`).join('')}</tr>
      </thead>
      <tbody>
        ${rows
          .map(
            (row) =>
              `<tr>${keys
                .map((k) => `<td>${row[k] ?? ''}</td>`)
                .join('')}</tr>`
          )
          .join('')}
      </tbody>
    </table>
  </body>
  </html>`;

  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'networkidle0' });
  await page.pdf({ path: exportPath, format: 'A4', landscape: true });
  await browser.close();

  console.log('[exportGenericPdf] ✅ Export abgeschlossen:', exportPath);
  return exportPath;
};

// =====================================================
// 📄 NEU: Export einzelner FALL (Case) als PDF
// =====================================================
exports.exportCaseDetailToPdf = async (caseData, filename, title, tenantSlug = 'defaultTenant') => {
  const escape = (s) =>
    String(s ?? '-')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const exportPath = getTempExportPath(filename, tenantSlug);

  const html = `
  <html lang="de">
  <head>
    <meta charset="UTF-8">
    <style>
      body { font-family: Arial, sans-serif; margin: 40px; color: #111; }
      h1 { color: #004080; margin-bottom: 20px; }
      h2 { margin-top: 30px; }
      table { width: 100%; border-collapse: collapse; font-size: 12px; }
      th, td { border: 1px solid #ccc; padding: 6px; text-align: left; }
      th { background-color: #f5f5f5; }
      tr:nth-child(even) { background: #fafafa; }
    </style>
  </head>
  <body>
    <h1>${escape(title)}</h1>

${caseData.case_nr
  ? `<p><strong>Fall-Nr.:</strong> ${escape(caseData.case_nr)}</p>`
  : ''
}
${caseData.linked_ticket_nr
  ? `<p><strong>Verknüpftes Ticket:</strong> ${escape(caseData.linked_ticket_nr)}</p>`
  : ''
}
    <p><strong>Status:</strong> ${escape(caseData.status)}</p>
    <p><strong>Priorität:</strong> ${escape(caseData.priority)}</p>
    <p><strong>Schweregrad:</strong> ${escape(caseData.severity)}</p>
    <p><strong>Pruefbereich:</strong> ${escape(caseData.category_name)}</p>
    <p><strong>Verantwortlich:</strong> ${escape(caseData.responsible_name)}</p>
    <p><strong>Team:</strong> ${escape(caseData.responsible_team_name)}</p>
    <p><strong>Ort:</strong> ${escape(caseData.location)}</p>
    <p><strong>Gemeldet von:</strong> ${escape(caseData.reported_by_name || 'Anonym')}</p>

    <h2>Beschreibung</h2>
    <p>${escape(caseData.description)}</p>

    ${caseData.root_cause ? `<h2>Ursache</h2><p>${escape(caseData.root_cause)}</p>` : ''}

    <h2>Maßnahmen</h2>
    ${!caseData.actions || !caseData.actions.length
      ? '<p><em>Keine Maßnahmen erfasst.</em></p>'
      : `<table>
          <thead>
            <tr><th>Datum</th><th>Benutzer</th><th>Aktion</th></tr>
          </thead>
          <tbody>
            ${caseData.actions
              .map(a => `
                <tr>
                  <td>${escape(a.created_at_formatted || '')}</td>
                  <td>${escape(a.user_name || '-')}</td>
                  <td>${escape(a.action_text || '-')}</td>
                </tr>`)
              .join('')}
          </tbody>
        </table>`}

    <footer style="margin-top:40px; font-size:12px; color:#666;">
      Exportiert am ${new Date().toLocaleString('de-DE')}
    </footer>
  </body>
  </html>`;

  const browser = await require('puppeteer').launch({ headless: 'new' });
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'networkidle0' });
  await page.pdf({ path: exportPath, format: 'A4' });
  await browser.close();

  console.log('[exportCaseDetailToPdf] ✅ Export abgeschlossen:', exportPath);
  return exportPath;
};
