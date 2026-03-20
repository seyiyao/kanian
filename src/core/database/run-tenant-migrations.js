require('dotenv').config();

const { migrate } = require('./migrate');
const { getTenantPool } = require('../../tenant/database/tenantPoolFactory');

(async () => {

  const tenant = 'kanian_demo';

  console.log(`🚀 Starte Tenant Migrationen für ${tenant}...`);

  const pool = getTenantPool(tenant);

  try {

    await migrate(tenant, pool);

    console.log(`✅ Migrationen für ${tenant} abgeschlossen.`);

  } catch (err) {

    console.error('❌ Migration Fehler:', err);

  } finally {

    await pool.end();
    process.exit(0);

  }

})();