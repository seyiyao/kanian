'use strict';

/**
 * ==========================================================
 * KANIAN XLSX EXPORT GENERATOR
 * ----------------------------------------------------------
 * - basiert auf ExcelJS (keine SheetJS Security Probleme)
 * - dynamische Header
 * - sichere Fehlerbehandlung
 * - geeignet für Reports / Exporte
 * ==========================================================
 */

const ExcelJS = require('exceljs');

async function generateXLSX(rows, outputPath) {

  try {

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Export');

    /* --------------------------------------------------
       Sicherheitscheck
    -------------------------------------------------- */

    if (!Array.isArray(rows)) {
      throw new Error('XLSX Export: rows muss ein Array sein');
    }

    if (rows.length === 0) {

      sheet.addRow(['Keine Daten vorhanden']);

      await workbook.xlsx.writeFile(outputPath);

      return;

    }

    /* --------------------------------------------------
       Header generieren
    -------------------------------------------------- */

    const headers = Object.keys(rows[0]);

    sheet.columns = headers.map(header => ({
      header,
      key: header,
      width: 22
    }));

    /* --------------------------------------------------
       Daten schreiben
    -------------------------------------------------- */

    rows.forEach(row => {

      const cleanRow = {};

      headers.forEach(h => {

        let value = row[h];

        if (value === null || value === undefined) {
          value = '';
        }

        cleanRow[h] = value;

      });

      sheet.addRow(cleanRow);

    });

    /* --------------------------------------------------
       Styling
    -------------------------------------------------- */

    sheet.getRow(1).font = { bold: true };

    sheet.eachRow((row, index) => {

      if (index === 1) return;

      row.alignment = { vertical: 'middle' };

    });

    /* --------------------------------------------------
       Datei speichern
    -------------------------------------------------- */

    await workbook.xlsx.writeFile(outputPath);

  } catch (err) {

    console.error('[XLSX EXPORT ERROR]', err.message);

    throw err;

  }

}

module.exports = {
  generateXLSX
};