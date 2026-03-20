// 📁 src/core/database/run-migrations.js
require('dotenv').config();
const { migrate } = require('./migrate');
const corePool = require('./corePool');

(async () => {
  console.log('🚀 Starte Core-Migrationen...');

  try {
    await migrate('core', corePool);
    console.log('✅ Alle Core-Migrationen abgeschlossen.');
  } catch (err) {
    console.error('❌ Fehler bei Migration:', err.message);
  } finally {
    await corePool.end();
    process.exit(0);
  }
})();
