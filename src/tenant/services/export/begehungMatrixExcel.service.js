const ExcelJS = require('exceljs');
const { getTempExportPath } = require('@utils/export/exportPath.util');

/**
 * 🏢 ENTERPRISE MATRIX EXPORT (Performance-Optimiert)
 *
 * Sheet 1: Matrix (Wide Format)
 * Sheet 2: Long_Format (BI / Pivot Ready)
 * Sheet 3: Meta (Audit Info)
 *
 * O(n) statt O(n²)
 */
async function exportResponsesMatrixExcel(
  sessions = [],
  allAntworten = [],
  tenantSlug = 'defaultTenant',
  filename = 'begehungen-matrix.xlsx'
) {
  const workbook = new ExcelJS.Workbook();

  /* =====================================================
     🔹 PERFORMANCE-VORBEREITUNG
     ===================================================== */

  // Session Map (O(1) Zugriff)
  const sessionMap = new Map();
  sessions.forEach(s => {
    sessionMap.set(s.uuid, s);
  });

  // Antworten nach Session gruppieren (O(1) Zugriff)
  const antwortenBySession = new Map();
  allAntworten.forEach(a => {
    if (!antwortenBySession.has(a.session_id)) {
      antwortenBySession.set(a.session_id, []);
    }
    antwortenBySession.get(a.session_id).push(a);
  });

  // Fragen global sammeln
  const fragenMap = new Map();

  allAntworten.forEach(a => {
    if (a.frage_id && !fragenMap.has(a.frage_id)) {
      fragenMap.set(a.frage_id, {
        frage: a.frage,
        pruefbereich: a.pruefbereich
      });
    }
  });

  const fragenIds = Array.from(fragenMap.keys()).sort();


  /* =====================================================
     🥇 SHEET 1 – MATRIX (Wide Format)
     ===================================================== */

  const matrixSheet = workbook.addWorksheet('Matrix');

  const baseColumns = [
    { header: 'Session-ID', key: 'session_id', width: 36 },
    { header: 'Datum', key: 'datum', width: 20 },
    { header: 'Pruefbereich', key: 'pruefbereich', width: 25 },
    { header: 'Durchführer', key: 'durchfuehrender', width: 20 }
  ];

  const frageColumns = [];

  fragenIds.forEach(fid => {
    const f = fragenMap.get(fid);

    frageColumns.push({
      header: `${f.pruefbereich} | ${f.frage}`,
      key: fid,
      width: 35
    });

    frageColumns.push({
      header: `${f.pruefbereich} | ${f.frage} (Kommentar)`,
      key: `${fid}_comment`,
      width: 35
    });
  });

  matrixSheet.columns = [...baseColumns, ...frageColumns];

  for (const s of sessions) {

    const antworten = antwortenBySession.get(s.uuid) || [];

    const rowMap = {};

    antworten.forEach(a => {
        let value = a.antwort;

        if (typeof value === 'string' && value.trim().startsWith('[')) {
          try {
            const parsed = JSON.parse(value);
            if (Array.isArray(parsed)) {
              value = parsed.join(', ');
            }
          } catch {
            // fallback: raw string
          }
        }
        
        if (!value || value === '') {
          value = '—';
        }

      rowMap[a.frage_id] = value;
      rowMap[`${a.frage_id}_comment`] = a.kommentar || '';
    });

    // Fehlende Fragen auffüllen
    fragenIds.forEach(fid => {
      if (!rowMap[fid]) rowMap[fid] = '—';
      if (!rowMap[`${fid}_comment`]) rowMap[`${fid}_comment`] = '';
    });

    matrixSheet.addRow({
      session_id: s.uuid,
      datum: new Date(s.durchfuehrung),
      pruefbereich: s.kategorie_titel || '—',
      durchfuehrender: s.durchfuehrender_name || '—',
      ...rowMap
    });
  }

  // Styling
  matrixSheet.getRow(1).font = { bold: true };
  matrixSheet.views = [{ state: 'frozen', ySplit: 1 }];
  if (matrixSheet.columnCount > 0) {
    const lastColLetter =
      matrixSheet.getColumn(matrixSheet.columnCount).letter;
  
    matrixSheet.autoFilter = {
      from: 'A1',
      to: `${lastColLetter}1`
    };
  }
  matrixSheet.getColumn('datum').numFmt = 'dd.mm.yyyy hh:mm';

  matrixSheet.eachRow(row => {
    row.alignment = { vertical: 'top', wrapText: true };
  });


  /* =====================================================
     🥈 SHEET 2 – LONG FORMAT (BI READY)
     ===================================================== */

  const longSheet = workbook.addWorksheet('Long_Format');

  longSheet.columns = [
    { header: 'Session-ID', key: 'session_id', width: 36 },
    { header: 'Datum', key: 'datum', width: 20 },
    { header: 'Pruefbereich', key: 'pruefbereich', width: 25 },
    { header: 'Frage', key: 'frage', width: 35 },
    { header: 'Antwort', key: 'antwort', width: 30 },
    { header: 'Kommentar', key: 'kommentar', width: 30 }
  ];

  allAntworten.forEach(a => {
    const session = sessionMap.get(a.session_id);

    longSheet.addRow({
      session_id: a.session_id,
      datum: session ? new Date(session.durchfuehrung) : null,
      pruefbereich: a.pruefbereich,
      frage: a.frage,
      antwort: Array.isArray(a.antwort)
        ? a.antwort.join(', ')
        : a.antwort || '—',
      kommentar: a.kommentar || ''
    });
  });

  longSheet.getRow(1).font = { bold: true };
  longSheet.views = [{ state: 'frozen', ySplit: 1 }];
  if (longSheet.columnCount > 0) {
    const lastColLetter =
      longSheet.getColumn(longSheet.columnCount).letter;
  
    longSheet.autoFilter = {
      from: 'A1',
      to: `${lastColLetter}1`
    };
  }
  longSheet.getColumn('datum').numFmt = 'dd.mm.yyyy hh:mm';


  /* =====================================================
     🥉 SHEET 3 – META (Audit Info)
     ===================================================== */

  const metaSheet = workbook.addWorksheet('Meta');

  metaSheet.columns = [
    { header: 'Exportiert am', key: 'exported_at', width: 25 },
    { header: 'Mandant', key: 'tenant', width: 25 },
    { header: 'Anzahl Sessions', key: 'session_count', width: 20 },
    { header: 'Anzahl Antworten', key: 'antwort_count', width: 20 }
  ];

  metaSheet.addRow({
    exported_at: new Date(),
    tenant: tenantSlug,
    session_count: sessions.length,
    antwort_count: allAntworten.length
  });

  metaSheet.getRow(1).font = { bold: true };


  /* =====================================================
     💾 SPEICHERN
     ===================================================== */

  const exportPath = getTempExportPath(filename, tenantSlug);
  await workbook.xlsx.writeFile(exportPath);

  return exportPath;
}

module.exports = {
  exportResponsesMatrixExcel
};