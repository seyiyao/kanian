'use strict';

require('dotenv').config();

const { migrate } = require('./migrate');
const { getTenantPool } = require('../../tenant/database/tenantPoolFactory');

function discoverTenants() {

  const tenants = [];

  for (const key of Object.keys(process.env)) {

    if (!key.startsWith('TENANT_DB_')) continue;

    const slug = key
      .replace('TENANT_DB_', '')
      .toLowerCase();

    tenants.push(slug);

  }

  return tenants;

}

(async () => {

  try {

    const tenants = discoverTenants();

    if (!tenants.length) {
      throw new Error('Keine TENANT_DB_* Konfiguration gefunden.');
    }

    console.log(`🚀 Starte Tenant Migrationen für ${tenants.length} Mandanten...\n`);

    for (const tenant of tenants) {

      console.log(`🏢 Tenant: ${tenant}`);

      const pool = getTenantPool(tenant);

      try {

        await migrate(tenant, pool);

        console.log(`✅ Migrationen abgeschlossen: ${tenant}\n`);

      } catch (err) {

        console.error(`❌ Migration Fehler bei ${tenant}:`, err.message);
        throw err;

      } finally {

        try {
          await pool.end();
        } catch (_) {}

      }

    }

    console.log('🎉 Alle Tenant Migrationen abgeschlossen.');

    process.exit(0);

  } catch (err) {

    console.error('❌ Migration Runner Fehler:', err);

    process.exit(1);

  }

})();