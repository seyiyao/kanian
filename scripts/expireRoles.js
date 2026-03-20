// scripts/cleanup-expired-roles.js
require('dotenv').config();
const { Pool } = require('pg');

const centralPool = new Pool({
  connectionString: process.env.CENTRAL_DATABASE_URL,
});

(async () => {
  const client = await centralPool.connect();

  try {
    const now = new Date();

    await client.query(`
      DELETE FROM user_roles 
      WHERE expires_at IS NOT NULL 
      AND expires_at <= $1
    `, [now]);

    console.log('⏳ Abgelaufene Rollen entfernt');

  } catch (err) {
    console.error('❌ Fehler beim Ablauf-Cron:', err);

  } finally {
    client.release();
    await centralPool.end();
  }
})();