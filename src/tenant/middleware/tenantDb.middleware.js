'use strict';

const { getTenantPool } = require('../database/tenantPoolFactory');
const prometheus = require('prom-client');

const register = prometheus.register;

let activeConnections =
  register.getSingleMetric('kanian_tenant_active_connections');

if (!activeConnections) {
  activeConnections = new prometheus.Gauge({
    name: 'kanian_tenant_active_connections',
    help: 'Aktive Tenant-DB-Verbindungen'
  });
}

async function tenantDbMiddleware(req, res, next) {

  if (res.headersSent) return next();

  const startTime = Date.now();

  let client;

  try {

    /* Core Session Schutz */

    if (req.session?.coreUser) {
      return res.status(403).send('Unzulässige Session-Konstellation.');
    }

    /* Tenant prüfen */

    const slug = req.tenantSlug;
    const tenantId = req.tenant_id;

    if (!slug || !tenantId) {
      return res.status(400).send('Tenant-Kontext fehlt.');
    }

    /* Pool holen */

    const pool = getTenantPool(slug);
    client = await pool.connect();

    /* -------------------------------------------------- */
    /* RLS Context setzen */
    /* -------------------------------------------------- */

    await client.query(
      `SELECT set_config('kanian.tenant', $1, false)`,
      [tenantId]
    );

    /* Debug */

    const check = await client.query(
      `SELECT current_setting('kanian.tenant', true)`
    );

    console.log('🧪 tenant context:', check.rows);

    /* Client in Request speichern */

    req.pgClient = client;

    activeConnections.inc();

    /* Release Handling */

    let released = false;

    const releaseClient = () => {
      if (!released && client) {
        client.release();
        activeConnections.dec();
        released = true;
      }
    };

    res.once('finish', releaseClient);
    res.once('close', releaseClient);

    return next();

  } catch (err) {

    console.error('[tenantDb] Fehler:', err.message);

    if (client) {
      try { client.release(); } catch (_) {}
    }

    if (!res.headersSent) {
      return res.status(500).send('Tenant DB Fehler.');
    }

    return next(err);

  } finally {

    const ms = Date.now() - startTime;

    if (process.env.DEBUG_MODE === 'true') {
      console.debug(`🏁 [tenantDb] erledigt in ${ms} ms`);
    }

  }

}

module.exports = tenantDbMiddleware;