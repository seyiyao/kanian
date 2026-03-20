// 📁 src/core/automation/notify/teams.js
const fetch = require('node-fetch');
const { getTenantSetting } = require('./slack');

async function sendTeamsMessage(tenantSlug, message) {
  try {
    const webhookUrl = await getTenantSetting(tenantSlug, 'teams_webhook_url');
    if (!webhookUrl) return;

    await fetch(webhookUrl, {
      method: 'POST',
      body: JSON.stringify({ text: message }),
      headers: { 'Content-Type': 'application/json' },
    });

    console.log(`✅ Teams-Nachricht an ${tenantSlug}`);
  } catch (err) {
    console.error(`❌ Teams-Fehler (${tenantSlug}):`, err.message);
  }
}

module.exports = { sendTeamsMessage };
