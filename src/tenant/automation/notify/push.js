// 📱 src/core/automation/notify/push.js
const webpush = require('web-push');

/**
 * 🧩 Sicherer Push-Service (funktioniert auch ohne .env im Testmodus)
 */
function initWebPush() {
  try {
    const { VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY } = process.env;

    if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY) {
      console.warn('⚠️ VAPID Keys fehlen – Push-Service läuft im Dummy-Modus');
      // Dummy-Client: verhindert Abstürze bei Tests oder lokaler Entwicklung
      return {
        sendNotification: async (sub, payload) => {
          console.log('📭 [DummyPush] sendNotification übersprungen');
          return true;
        },
      };
    }

    webpush.setVapidDetails(
      'mailto:support@kanian.app',
      VAPID_PUBLIC_KEY,
      VAPID_PRIVATE_KEY
    );

    console.log('📡 WebPush erfolgreich initialisiert');
    return webpush;
  } catch (err) {
    console.error('❌ WebPush Initialisierung fehlgeschlagen:', err.message);
    // Fallback-Objekt, das Aufrufe abfängt
    return {
      sendNotification: async () => {
        console.log('📭 [FallbackPush] deaktiviert');
        return true;
      },
    };
  }
}

const pushClient = initWebPush();

/**
 * Holt alle Push-Subscriptions eines Benutzers
 */
async function getUserPushSubscriptions(client, userId) {
  const res = await client.query(
    'SELECT subscription FROM push_subscriptions WHERE user_id=$1',
    [userId]
  );

  return res.rows
    .map((r) =>
      typeof r.subscription === 'string'
        ? JSON.parse(r.subscription)
        : r.subscription
    )
    .filter(Boolean);
}

/**
 * Sendet Push-Nachricht an Benutzer
 */
async function sendPushToUser(client, userId, payload) {
  if (!client || !userId) return;

  try {
    const subs = await getUserPushSubscriptions(client, userId);

    for (const sub of subs) {
      try {
        await pushClient.sendNotification(sub, JSON.stringify(payload));
        console.log(`✅ Push gesendet an User ${userId}`);
      } catch (err) {
        console.error(
          `❌ Push fehlgeschlagen an User ${userId}:`,
          err.message
        );
      }
    }
  } catch (err) {
    console.error('❌ [sendPushToUser] Fehler:', err.message);
  }
}

module.exports = { sendPushToUser };
