// 📁 tools/test-tenant-db.js
require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.TENANT_DEMO_DB,
  ssl: process.env.PGSSLMODE === 'require' ? { rejectUnauthorized: false } : false
});

(async () => {
  try {
    console.log('🔍 Verbinde mit TENANT_DEMO_DB:', process.env.TENANT_DEMO_DB);
    const res = await pool.query('SELECT current_database(), current_user');
    console.log('✅ Erfolgreich verbunden:', res.rows[0]);
  } catch (err) {
    console.error('❌ Fehler beim Verbinden:', err.message);
  } finally {
    await pool.end();
  }
})();
