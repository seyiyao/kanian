// 📁 src/utils/cache.util.js
// ⚡ Lightweight In-Memory Cache (Redis disabled)

const memoryCache = new Map();

// TTL in Sekunden
const DEFAULT_TTL = 60;

function now() {
  return Date.now();
}

async function get(key) {
  const entry = memoryCache.get(key);

  if (!entry) return null;

  // TTL prüfen
  if (entry.expiresAt < now()) {
    memoryCache.delete(key);
    return null;
  }

  return entry.value;
}

async function set(key, value, ttl = DEFAULT_TTL) {
  memoryCache.set(key, {
    value,
    expiresAt: now() + ttl * 1000
  });
}

async function del(key) {
  memoryCache.delete(key);
}

module.exports = { get, set, del };
