// Löscht DB eines Tenants
const { Client } = require('pg');

async function deleteTenantDatabase(dbName, adminConnectionString) {
  const client = new Client({ connectionString: adminConnectionString });
  await client.connect();

  try {
    await client.query(`DROP DATABASE IF EXISTS ${dbName}`);
    console.log(`🗑️ Tenant-Datenbank ${dbName} gelöscht`);
  } finally {
    await client.end();
  }
}

module.exports = { deleteTenantDatabase };
