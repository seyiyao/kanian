const fetch = require('node-fetch');

async function syncWithDMS(documentMeta) {
  try {
    if (!process.env.DMS_WEBHOOK_URL) {
      console.warn('⚠️ Kein DMS Webhook konfiguriert.');
      return;
    }
    const res = await fetch(process.env.DMS_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(documentMeta),
    });
    if (!res.ok) throw new Error(`DMS-Webhook Fehler: ${res.statusText}`);
    console.log(`📎 DMS Sync erfolgreich für ${documentMeta.filename}`);
  } catch (err) {
    console.error('❌ DMS Sync Fehler:', err.message);
  }
}

module.exports = { syncWithDMS };
