// 📁 src/utils/csvGenerator.js
const { Parser } = require('json2csv');

/**
 * 🔄 Wandelt JSON-Daten in CSV-Format um
 * @param {Array<Object>} data - Array von Objekten (z. B. Tickets, Logs, KPIs)
 * @param {Array<string>} [fields] - Keys in fester Spaltenreihenfolge
 * @param {Array<string>} [labels] - Anzeigenamen für Spaltenüberschriften
 * @returns {string} CSV-String (mit UTF-8 BOM für Excel-Kompatibilität)
 */
exports.generateCSV = (data = [], fields = null, labels = null) => {
  if (!Array.isArray(data)) {
    throw new Error('❌ Ungültige Eingabedaten für CSV');
  }
  if (data.length === 0) {
    return '\uFEFF'; // Leere CSV mit BOM für Excel
  }

  try {
    let fieldConfig;

    if (fields) {
      // Falls Labels mitgegeben → Labels nutzen, sonst Keys als Überschrift
      fieldConfig = fields.map((f, i) => ({
        label: labels?.[i] || f,
        value: f
      }));
    } else {
      // Automatisch alle Keys aus erstem Objekt nehmen
      fieldConfig = Object.keys(data[0]);
    }

    const parser = new Parser({
      fields: fieldConfig,
      delimiter: ';', // Excel-kompatibel für DE
      quote: '"',
      withBOM: true
    });

    return parser.parse(data);
  } catch (err) {
    console.error('❌ Fehler beim CSV-Export:', err);
    throw new Error('CSV-Export fehlgeschlagen');
  }
};
