// src/core/tenant/scripts/list-tenants.js
const { Client } = require('pg');

const adminConnection = process.env.CORE_DB || 'postgres://postgres:postgres@localhost:5432/kanian_admin';

(async () => {
  const client = new Client({ connectionString: adminConnection });
  try {
    await client.connect();
    const res = await client.query(`
      SELECT id, name, slug, db_name, is_active, created_at
      FROM tenants
      ORDER BY created_at DESC
    `);

    if (!res.rows.length) {
      console.log('ℹ️ Keine Mandanten gefunden.');
      return;
    }

    console.log('📋 Mandantenübersicht:\n');
    res.rows.forEach(t => {
      console.log(`🔸 ${t.name} [${t.slug}]`);
      console.log(`    ↪ DB: ${t.db_name}`);
      console.log(`    ↪ Aktiv: ${t.is_active ? '✅ Ja' : '❌ Nein'}`);
      console.log(`    ↪ Erstellt: ${new Date(t.created_at).toLocaleString()}`);
    });

  } catch (err) {
    console.error('❌ Fehler beim Abrufen der Mandanten:', err.message);
  } finally {
    await client.end();
  }
})();
