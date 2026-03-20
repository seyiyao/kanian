// scripts/migrate-leadership-data.js
const db = require('../src/core/database/betterDb'); // <== jetzt besser

function migrate() {
  const reports = db.prepare('SELECT * FROM leadership_reports').all();
  console.log('🔍 Anzahl Reports:', reports.length);

  const insert = db.prepare(`
    INSERT INTO leadership_logs (
      report_id, user_id, role, bereich, zeitraum_von, zeitraum_bis,
      abschnitt, label, value, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  let count = 0;

  for (const r of reports) {
    let parsed;
    try {
      parsed = JSON.parse(r.data || '{}');
    } catch (err) {
      console.warn(`❌ Fehlerhaftes JSON bei Report ${r.id}:`, err.message);
      continue;
    }

    for (const abschnitt of Object.keys(parsed)) {
      const felder = parsed[abschnitt];
      if (typeof felder !== 'object') continue;

      for (const label of Object.keys(felder)) {
        insert.run(
          r.id,
          r.user_id,
          r.role,
          r.bereich,
          r.zeitraum_von,
          r.zeitraum_bis,
          abschnitt,
          label,
          String(felder[label] ?? ''),
          r.created_at
        );
        count++;
      }
    }
  }

  console.log(`✅ Migration abgeschlossen: ${count} Einzelfelder übertragen.`);
}

migrate();
