'use strict';

const ExcelJS = require('exceljs');

const templatesModel = require('@qualitaetsradar-models/management/templates');
const fragenModel = require('@qualitaetsradar-models/management/fragen');
const pruefbereicheModel = require('@qualitaetsradar-models/management/pruefbereiche');

const {
  getLatestAnswerSet
} = require('@tenant/system/answerSets.model');

const ANSWERSET_ALIASES = require('@tenant/system/answerSet.aliases');

async function importTemplateFromFile({
  pgClient,
  filePath,
  mandant_id,
  user
}) {

  /* --------------------------------------------------
     Excel Datei laden
  -------------------------------------------------- */

  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(filePath);

  const sheet = workbook.worksheets[0];

  if (!sheet) {
    throw new Error('❌ Excel-Datei enthält kein Sheet.');
  }

  /* --------------------------------------------------
     Excel → JSON konvertieren
  -------------------------------------------------- */

  const rows = [];

  const headerRow = sheet.getRow(1);

  const headers = headerRow.values
    .slice(1)
    .map(h => String(h || '').toLowerCase().trim());

  sheet.eachRow((row, rowNumber) => {

    if (rowNumber === 1) return;

    const obj = {};

    headers.forEach((header, index) => {

      const value = row.getCell(index + 1).value;

      obj[header] =
        value?.text ??
        value ??
        '';

    });

    rows.push(obj);

  });

  if (!rows.length) {
    throw new Error('❌ Datei ist leer.');
  }

  /* --------------------------------------------------
     Theme bestimmen
  -------------------------------------------------- */

  const themeRaw = rows[0].theme || rows[0].template_theme;

  if (!themeRaw) {
    throw new Error('❌ Theme fehlt in der Excel-Datei.');
  }

  const normalizedTheme = String(themeRaw).toLowerCase().trim();

  const themeCheck = await pgClient.query(
    'SELECT key FROM begehungen_themes WHERE key = $1 AND aktiv = true',
    [normalizedTheme]
  );

  if (themeCheck.rowCount === 0) {
    throw new Error(`❌ Ungültiges oder inaktives Theme: ${normalizedTheme}`);
  }

  /* --------------------------------------------------
     Expert Zugriff prüfen
  -------------------------------------------------- */

  const begehungen = user?.begehungen;

  if (begehungen?.role === 'expert') {

    if (
      !Array.isArray(begehungen.themes) ||
      !begehungen.themes.includes(normalizedTheme)
    ) {
      throw new Error('❌ Kein Zugriff auf dieses Theme.');
    }

  }

  await pgClient.query('BEGIN');

  try {

    const template = await templatesModel.createTemplate(pgClient, {
      mandant_id,
      theme: normalizedTheme,
      created_by: user.id
    });

    let position = 0;

    for (const row of rows) {

      position++;

      const rawKategorie = String(row.kategorie || '').trim();
      const frageText = String(row.frage || '').trim();

      if (!rawKategorie) {
        throw new Error(`❌ Kategorie fehlt (Zeile ${position}).`);
      }

      if (!frageText) {
        throw new Error(`❌ Frage fehlt (Zeile ${position}).`);
      }

      /* --------------------------------------------------
         Prüfbereich
      -------------------------------------------------- */

      let kategorie = await pruefbereicheModel.findByTitelIgnoreCase(
        pgClient,
        mandant_id,
        rawKategorie
      );

      if (!kategorie) {

        kategorie = await pruefbereicheModel.createPruefbereich(
          pgClient,
          mandant_id,
          normalizedTheme,
          rawKategorie
        );

      }

      /* --------------------------------------------------
         AnswerSet bestimmen
      -------------------------------------------------- */

      let rawType = row.antworttyp || row.answer_set_key || '';
      rawType = String(rawType).toUpperCase().trim();

      const answerSetKey =
        ANSWERSET_ALIASES[rawType] ||
        rawType ||
        'YES_NO_NA';

      const set = await getLatestAnswerSet(pgClient, answerSetKey);

      if (!set) {
        throw new Error(
          `❌ Ungültiges AnswerSet: ${answerSetKey} (Zeile ${position})`
        );
      }

      /* --------------------------------------------------
         Pflichtfeld
      -------------------------------------------------- */

      const pflichtRaw = row.pflichtfeld;

      const pflichtfeld =
        pflichtRaw === 1 ||
        pflichtRaw === '1' ||
        String(pflichtRaw).toLowerCase() === 'ja';

      /* --------------------------------------------------
         Frage erstellen
      -------------------------------------------------- */

      await fragenModel.createFrage(pgClient, {
        mandant_id,
        template_id: template.id,
        frage: frageText,
        beschreibung: row.beschreibung || null,
        answer_set_key: set.key,
        answer_set_version: set.version,
        pflichtfeld,
        position,
        aktiv: false,
        pruefbereich_id: kategorie.uuid
      });

    }

    await pgClient.query('COMMIT');

    return {
      template_id: template.id,
      imported: rows.length
    };

  } catch (err) {

    await pgClient.query('ROLLBACK');
    throw err;

  }

}

module.exports = {
  importTemplateFromFile
};