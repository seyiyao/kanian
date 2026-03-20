'use strict';

const express = require('express');
const router = express.Router();

const corePool = require('@core/database/corePool');
const { getTenantPool } = require('@tenant/database/tenantPoolFactory');

const auditLogger = require('../../infrastructure/audit/audit.middleware');

/* ─────────────────────────────────────────────
   Tenant Slugs laden
──────────────────────────────────────────── */

async function getAllTenantSlugs() {

  const { rows } = await corePool.query(
    'SELECT slug FROM tenants WHERE active = true'
  );

  return rows.map(r => r.slug);

}


/* ─────────────────────────────────────────────
   Health Check
──────────────────────────────────────────── */

router.get('/health', async (req, res) => {

  const results = [];

  try {

    const slugs = await getAllTenantSlugs();

    for (const slug of slugs) {

      const entry = {
        slug,
        status: 'ok',
        details: {}
      };

      let client;

      try {

        client =
          await getTenantPool(slug).connect();

        /* User Test */

        const uRes =
          await client.query(
            'SELECT email FROM users LIMIT 1'
          );

        entry.details.userCount = uRes.rowCount;

        /* Audit Test */

        try {

          const fakeReq = {
            method: 'GET',
            originalUrl: '/health',
            ip: '127.0.0.1',
            session: { user: { id: 'system' } },
            tenantSlug: slug
          };

          const fakeRes = { on: () => {} };

          await new Promise(resolve =>
            auditLogger(fakeReq, fakeRes, resolve)
          );

          entry.details.audit = 'ok';

        } catch {

          entry.details.audit = 'fail';

        }

      } catch (err) {

        entry.status = 'fail';
        entry.error = err.message;

      } finally {

        if (client) client.release();

      }

      results.push(entry);

    }

    res.json({
      status: 'success',
      tenants: results
    });

  } catch (err) {

    res.status(500).json({
      status: 'error',
      error: err.message
    });

  }

});

module.exports = router;