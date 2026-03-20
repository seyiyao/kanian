// 📁 src/core/security/crypto.js
const crypto = require('crypto');

const rawKey = process.env.LOG_ENCRYPTION_KEY_BASE64 || '';
let secretKey;

try {
  if (!rawKey) {
    console.warn('⚠️ [Crypto] Kein LOG_ENCRYPTION_KEY_BASE64 – DEV-Fallback!');
    secretKey = crypto.createHash('sha256').update('dev-fallback-key').digest();
  } else {
    secretKey = Buffer.from(rawKey, 'base64');
    if (secretKey.length !== 32) {
      throw new Error(`Ungültige Key-Länge: ${secretKey.length} Bytes (erwartet 32)`);
    }
  }
} catch (err) {
  console.error('❌ [Crypto] Key-Fehler:', err.message);
  throw new Error('Encryption-Key ungültig. Bitte .env prüfen!');
}

const ALGO = 'aes-256-cbc';

/**
 * 🔐 Verschlüsselt Text (mit Prefix `enc:`)
 */
function encrypt(plainText) {
  if (!plainText) return null;
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(ALGO, secretKey, iv);
  const encrypted = Buffer.concat([cipher.update(plainText, 'utf8'), cipher.final()]);
  return 'enc:' + iv.toString('hex') + ':' + encrypted.toString('hex');
}

/**
 * 🔓 Entschlüsselt nur, wenn Prefix `enc:` vorhanden
 */
function decrypt(value) {
  if (!value) return null;
  if (!value.startsWith('enc:')) return value; // ✅ Plaintext → unverändert zurückgeben

  const parts = value.replace(/^enc:/, '').split(':');
  if (parts.length !== 2) throw new Error('Ungültiges verschlüsseltes Format');

  const iv = Buffer.from(parts[0], 'hex');
  const encrypted = Buffer.from(parts[1], 'hex');

  const decipher = crypto.createDecipheriv(ALGO, secretKey, iv);
  const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);
  return decrypted.toString('utf8');
}

/**
 * 🔑 Sicheres Passwort (z. B. für neue Tenants)
 */
function generateSecurePassword(length = 16) {
  return crypto.randomBytes(length).toString('base64url').slice(0, length);
}

module.exports = { encrypt, decrypt, generateSecurePassword };
