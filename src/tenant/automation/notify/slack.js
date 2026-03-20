'use strict';

const fetch = require('node-fetch');
const { getTenantPool } = require('../../database/tenantPoolFactory');

/**
 * 🔎 Hole Slack-WebHook aus Tenant-DB
 */
async function getSlackWebhook(tenantSlug) {

  try {

    const pool = getTenantPool(tenantSlug);

    const { rows } = await pool.query(`
      SELECT slack_webhook_url
      FROM settings
      LIMIT 1
    `);

    return rows.length ? rows[0].slack_webhook_url : null;

  } catch (err) {

    // Tabelle existiert noch nicht → Feature deaktiviert
    if (err.code === '42P01') {
      if (process.env.DEBUG_MODE === 'true') {
        console.warn('⚠️ settings Tabelle fehlt → Slack deaktiviert');
      }
      return null;
    }

    throw err;
  }
}

/**
 * 📢 Slack-Benachrichtigung senden
 */
async function notifySlack({ tenantSlug, message }) {
  try {
    if (!tenantSlug) {
      throw new Error('tenantSlug fehlt');
    }

    const webhookUrl = await getSlackWebhook(tenantSlug);

    if (!webhookUrl) {
      if (process.env.DEBUG_MODE === 'true') {
        console.warn(`⚠️ Kein Slack Webhook für Tenant ${tenantSlug}`);
      }
      return;
    }

    await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: message }),
    });

    if (process.env.DEBUG_MODE === 'true') {
      console.log(`✅ Slack-Nachricht an ${tenantSlug} gesendet.`);
    }

  } catch (err) {
    console.error(`❌ Slack-Notify Fehler (${tenantSlug}):`, err.message);
  }
}

module.exports = {
  notifySlack,
  getTenantSetting: getSlackWebhook
};