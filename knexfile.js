// knexfile.js
require('dotenv').config();

module.exports = async () => {
  const defaultTenant = process.env.DEFAULT_TENANT || 'DEMO';
  const envKey = `TENANT_DB_${defaultTenant.toUpperCase()}`;
  const connectionString = process.env[envKey];

  if (!connectionString) {
    throw new Error(`Keine DB-Config gefunden für ${envKey}`);
  }

  return {
    client: 'pg',
    connection: connectionString,
    migrations: {
      directory: './src/migrations',
      tableName: '_knex_migrations'
    }
  };
};