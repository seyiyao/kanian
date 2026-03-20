// 📁 src/core/tenant/run-tenant-migrations.js
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { connectToTenant, getAllTenantSlugs } = require('../tenants');

(async () => {
  console.log('🚀 Starte Tenant-Migrationen...');
  const slugs = await getAllTenantSlugs();

  for (const slug of slugs) {
    console.log(`\n🏁 Tenant: ${slug}`);
    const client = await connectToTenant(slug);

    try {
const migrationsPath = path.join(__dirname, '../migrations');
      const files = fs.readdirSync(migrationsPath).filter(f => f.endsWith('.sql')).sort();

      for (const file of files) {
        const sql = fs.readFileSync(path.join(migrationsPath, file), 'utf8');
        try {
          await client.query(sql);
          console.log(`✅ Migration ausgeführt: ${file}`);
        } catch (err) {
          console.error(`❌ Fehler bei ${file}: ${err.message}`);
        }
      }
    } catch (err) {
      console.error(`❌ Fehler bei Tenant ${slug}:`, err.message);
    } finally {
      client.release();
    }
  }

  console.log('\n✅ Alle Tenant-Migrationen abgeschlossen.');
  process.exit(0);
})();
