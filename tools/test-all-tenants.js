#!/usr/bin/env node
require('dotenv').config();

const corePool = require('../src/core/database/corePool');
const { getTenantPool } = require('../src/tenant/database/tenantPoolFactory');

(async () => {
  try {
    const { rows } = await corePool.query(
      'SELECT slug FROM tenants ORDER BY slug ASC'
    );

    const slugs = rows.map(r => r.slug);
    console.log(`🔍 Prüfe ${slugs.length} Tenants:`, slugs);

    for (const slug of slugs) {
      let client;

      try {
        const pool = getTenantPool(slug);
        client = await pool.connect();

        const res = await client.query(
          'SELECT current_database(), current_user;'
        );

        console.log(`✅ ${slug}:`, res.rows[0]);

        client.release();

      } catch (err) {
        if (client) client.release();
        console.error(`❌ ${slug}:`, err.message);
      }
    }

    process.exit(0);

  } catch (err) {
    console.error('❌ Fehler:', err.message);
    process.exit(1);
  }
})();