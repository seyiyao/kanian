/**
 * 📦 Redis Config – Kanian v3
 * -------------------------------------
 * Einheitliche Initialisierung für alle Module (Sessions, Caching, Queues).
 * Funktioniert auch ohne aktiven Redis-Server, wenn USE_REDIS=false gesetzt ist.
 */

const Redis = require('ioredis');

// 🧩 Optionales Feature-Flag aus .env
const useRedis = process.env.USE_REDIS !== 'false' && !!process.env.REDIS_URL;

// 🧱 Basis-Konfiguration
const redisOptions = {
  maxRetriesPerRequest: 3,
  enableReadyCheck: true,
  connectTimeout: 8000,
  lazyConnect: true,
  reconnectOnError: (err) => {
    console.warn('⚠️ Redis-Reconnect wegen Fehler:', err.message);
    return true;
  },
};

// 🧠 Client-Initialisierung
let redisClient = null;

if (useRedis) {
  try {
    redisClient = new Redis(process.env.REDIS_URL, redisOptions);

    redisClient.on('connect', () => {
      console.log('✅ Redis verbunden:', process.env.REDIS_URL);
    });

    redisClient.on('error', (err) => {
      console.error('❌ Redis-Fehler:', err.message);
    });

    redisClient.on('reconnecting', () => {
      console.log('♻️ Redis versucht, die Verbindung wiederherzustellen...');
    });

  } catch (err) {
    console.warn('⚠️ Redis konnte nicht initialisiert werden:', err.message);
    redisClient = null;
  }
} else {
  console.warn('⚠️ Redis ist deaktiviert (USE_REDIS=false oder REDIS_URL fehlt).');
}

/**
 * 🔹 Safe Getter: verhindert Zugriffe, wenn Redis nicht aktiv ist
 */
function getRedis() {
  if (!redisClient) {
    console.warn('⚠️ Redis-Client nicht aktiv – Fallback auf Memory.');
    return null;
  }
  return redisClient;
}

/**
 * 🧹 Graceful Shutdown Handler (wichtig für CI & Tests)
 */
async function closeRedis() {
  if (redisClient) {
    try {
      await redisClient.quit();
      console.log('🧹 Redis-Verbindung sauber beendet.');
    } catch (err) {
      console.error('⚠️ Fehler beim Schließen der Redis-Verbindung:', err.message);
    }
  }
}

module.exports = {
  redisClient,
  getRedis,
  closeRedis,
};
