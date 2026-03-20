'use strict';

const { createSafePool } = require('../../shared/database/pgSafe');

const pools = new Map();

function resolveEnvKey(slug) {

  const normalized = slug.toUpperCase();

  const primary = `TENANT_DB_${normalized}`;
  const prefixed = `TENANT_DB_KANIAN_${normalized}`;

  if (process.env[primary]) {
    return primary;
  }

  if (process.env[prefixed]) {
    return prefixed;
  }

  return primary; // Fehlermeldung nutzt primary
}

function getTenantPool(slug) {

  if (!slug) {
    throw new Error('Tenant-Slug fehlt.');
  }

  const key = slug.toLowerCase();

  if (!pools.has(key)) {

    const envKey = resolveEnvKey(slug);

    let rawConn = process.env[envKey];

    if (!rawConn) {
      throw new Error(`Keine DB-Config für Tenant ${slug} (${envKey}).`);
    }

    if (typeof rawConn !== 'string') {
      rawConn = String(rawConn);
    }

    try {
      rawConn = decodeURIComponent(rawConn);
    } catch (_) {}

    const pool = createSafePool({
      connectionString: rawConn.trim(),
      ssl: process.env.PGSSLMODE === 'require'
        ? { rejectUnauthorized: false }
        : false
    });

    if (process.env.DEBUG_MODE === 'true') {
      console.log(`🏢 [TenantPool] Pool erstellt für ${slug}`);
    }

    pools.set(key, pool);
  }

  return pools.get(key);
}

module.exports = { getTenantPool };