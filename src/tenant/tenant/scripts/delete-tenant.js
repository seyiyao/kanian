// src/core/tenant/scripts/delete-tenant.js
const { Client } = require('pg');
const readline = require('readline');

const adminConnection = process.env.POSTGRES_ADMIN || 'postgres://postgres:postgres@localhost:5432/postgres';
const coreDb = process.env.CORE_DB || 'postgres://postgres:postgres@localhost:5432/kanian_admin';

const slug = process.argv[2];

if (!slug) {
  console.error('❌ Bitte Slug des Tenants angeben: z. B. node delete-tenant.js kunde-a');
  process.exit(1);
}

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

rl.question(
  `⚠️ Bist du sicher, dass du den Mandanten "${slug}" inkl. Datenbank unwiderruflich löschen willst? (ja/nein): `,
  async answer => {
    if (answer.toLowerCase() !== 'ja') {
      console.log('❌ Abgebrochen.');
      rl.close();
      process.exit(0);
    }

    rl.close();

    const adminClient = new Client({ connectionString: adminConnection });
    const coreClient = new Client({ connectionString: coreDb });

    try {
      await coreClient.connect();
      const res = await coreClient.query(
        'SELECT db_name FROM tenants WHERE slug = $1',
        [slug]
      );

      if (!res.rows.length) {
        console.error('❌ Mandant nicht gefunden.');
        return;
      }

      const dbName = res.rows[0].db_name;

      console.log(`🗑 Lösche Datenbank "${dbName}"...`);
      await adminClient.connect();
      await adminClient.query(`DROP DATABASE IF EXISTS "${dbName}"`);

      console.log('📇 Entferne Eintrag aus tenant-Tabelle...');
      await coreClient.query('DELETE FROM tenants WHERE slug = $1', [slug]);

      console.log(`✅ Mandant "${slug}" vollständig gelöscht.`);
    } catch (err) {
      console.error('❌ Fehler beim Löschen:', err.message);
    } finally {
      await adminClient.end();
      await coreClient.end();
    }
  }
);
