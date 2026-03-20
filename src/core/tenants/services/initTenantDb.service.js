// src/core/tenant/services/initTenantDb.service.js
const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

async function createTenantDb(dbName, adminConnectionString) {
  const adminClient = new Client({ connectionString: adminConnectionString });
  await adminClient.connect();

  try {
    // 🔧 DB anlegen
    await adminClient.query(`CREATE DATABASE ${dbName}`);
    console.log(`✅ Datenbank ${dbName} erfolgreich erstellt.`);
  } catch (err) {
    if (err.message.includes('already exists')) {
      console.warn(`⚠️ Datenbank ${dbName} existiert bereits.`);
    } else {
      throw err;
    }
  } finally {
    await adminClient.end();
  }
}

async function runInitSql(dbName, initSqlPath, adminConnectionString) {
  const sql = fs.readFileSync(initSqlPath, 'utf8');
  const dbClient = new Client({
    connectionString: `${adminConnectionString}/${dbName}`
  });

  await dbClient.connect();
  await dbClient.query(sql);
  await dbClient.end();

  console.log(`✅ init.sql erfolgreich in ${dbName} ausgeführt.`);
}

module.exports = {
  createTenantDb,
  runInitSql
};
