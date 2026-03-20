// src/core/database/autoRepair.js
async function tableExists(pgClient, tableName) {
  const res = await pgClient.query(`
    SELECT to_regclass($1) IS NOT NULL AS exists
  `, [tableName]);
  return res.rows[0]?.exists;
}

async function autoRepair(pgClient) {
  const dbRes = await pgClient.query('SELECT current_database() AS db');
  console.log('🛠️ Starte Auto-Repair für:', dbRes.rows[0].db);

  // ✅ Tabelle: checklists
  if (!(await tableExists(pgClient, 'checklists'))) {
    console.log('➡️ Erstelle Tabelle: checklists');
    await pgClient.query(`
      CREATE TABLE checklists (
        id SERIAL PRIMARY KEY,
        type TEXT NOT NULL,
        date DATE NOT NULL,
        created_by UUID NOT NULL,
        FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
      );
    `);
  } else {
    console.log('✅ Tabelle checklists vorhanden');
  }

  // ✅ Tabelle: checklist_items
  if (!(await tableExists(pgClient, 'checklist_items'))) {
    console.log('➡️ Erstelle Tabelle: checklist_items');
    await pgClient.query(`
      CREATE TABLE checklist_items (
        id SERIAL PRIMARY KEY,
        checklist_id INTEGER NOT NULL,
        item TEXT NOT NULL,
        status TEXT NOT NULL,
        comment TEXT,
        photo_path TEXT,
        FOREIGN KEY (checklist_id) REFERENCES checklists(id) ON DELETE CASCADE
      );
    `);
  } else {
    console.log('✅ Tabelle checklist_items vorhanden');
  }

  console.log('🏁 Auto-Repair abgeschlossen.');
}

module.exports = { autoRepair };
