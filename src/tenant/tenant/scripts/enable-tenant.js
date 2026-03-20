// src/core/tenant/scripts/enable-tenant.js
require('dotenv').config();
const { Client } = require('pg');
const crypto = require('crypto');

const slug = process.argv[2];
const CORE_DB = process.env.CORE_DB || 'postgres://postgres:postgres@localhost:5432/kanian';

if (!slug || !/^[a-z0-9_-]+$/.test(slug)) {
  console.error('❌ Ungültiger oder fehlender Slug. Beispiel: node enable-tenant.js kunde-a');
  process.exit(1);
}

(async () => {
  const client = new Client({ connectionString: CORE_DB });

  try {
    await client.connect();

    const res = await client.query(
      `UPDATE tenants 
       SET is_active = true, updated_at = NOW() 
       WHERE slug = $1`,
      [slug]
    );

    if (res.rowCount === 0) {
      console.warn(`⚠️ Kein Mandant mit Slug "${slug}" gefunden.`);
    } else {
      console.log(`✅ Mandant "${slug}" wurde erfolgreich aktiviert.`);

      // 🔐 Audit-Log
      const timestamp = new Date().toISOString();
      const logEntry = {
        timestamp,
        action: 'ENABLE_TENANT',
        module: 'Tenant',
        description: `Mandant ${slug} aktiviert (Script)`,
        tenant_slug: slug,
        previous_hash: 'GENESIS'
      };
      logEntry.hash = crypto.createHash('sha256').update(JSON.stringify(logEntry)).digest('hex');

      await client.query(
        `INSERT INTO audit_log (timestamp, action, module, description, tenant_slug, hash, previous_hash, event_type) 
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
        [
          logEntry.timestamp,
          logEntry.action,
          logEntry.module,
          logEntry.description,
          logEntry.tenant_slug,
          logEntry.hash,
          logEntry.previous_hash,
          'SCRIPT_ACTION'
        ]
      );
    }
  } catch (err) {
    console.error('❌ Fehler beim Aktivieren des Mandanten:', err.message);
  } finally {
    await client.end();
  }
})();
