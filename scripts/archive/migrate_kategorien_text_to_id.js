const db = require('../src/core/database/database');

// 1. Stelle sicher, dass die Tabelle material_kategorien existiert
db.prepare(`
  CREATE TABLE IF NOT EXISTS material_kategorien (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    aktiv BOOLEAN NOT NULL DEFAULT 1,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  )
`).run();

// 2. Lese alle unterschiedlichen textbasierten Kategorien aus asset_catalog
const kategorien = db.prepare(`
  SELECT DISTINCT kategorie FROM view_asset_catalog WHERE kategorie IS NOT NULL
`).all();

const insertKategorie = db.prepare(`
  INSERT OR IGNORE INTO material_kategorien (name) VALUES (?)
`);

const selectKategorieId = db.prepare(`
  SELECT id FROM material_kategorien WHERE name = ?
`);

const updateMaterialKategorie = db.prepare(`
  UPDATE asset_catalog SET kategorie = ? WHERE kategorie = ?
`);

for (const k of kategorien) {
  const name = k.kategorie?.trim();
  if (!name) continue;

  insertKategorie.run(name);
  const kat = selectKategorieId.get(name);
  if (kat?.id) {
    updateMaterialKategorie.run(kat.id, name);
    console.log(`✅ Kategorie "${name}" → ID ${kat.id}`);
  }
}

console.log('✅ Migration abgeschlossen.');
