'use strict';
require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.CORE_DB
});

(async () => {
  try {
    const core = await pool.query(
      'DELETE FROM core_sessions WHERE expire < NOW()'
    );

    const tenant = await pool.query(
      'DELETE FROM tenant_sessions WHERE expire < NOW()'
    );

    console.log(`Cleanup erfolgreich:
Core: ${core.rowCount}
Tenant: ${tenant.rowCount}`);
  } catch (err) {
    console.error('Session-Cleanup Fehler:', err.message);
  } finally {
    await pool.end();
  }
})();