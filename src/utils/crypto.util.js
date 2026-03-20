'use strict';

/**
 * 📁 src/utils/crypto.util.js
 * Zentrale, sichere Wrapper-Funktionen für alle Module.
 * Bindet die geprüfte Implementierung aus src/core/security/crypto.js ein.
 */

const { encrypt, decrypt, generateSecurePassword } = require('../core/security/crypto');

/**
 * 🔐 Einheitlicher Encrypt-Wrapper
 * - Prüft Eingabetypen
 * - Gibt immer String oder null zurück
 */
function safeEncrypt(value) {
  if (value === undefined || value === null) return null;
  if (typeof value !== 'string') value = String(value);
  return encrypt(value);
}

/**
 * 🔓 Einheitlicher Decrypt-Wrapper
 * - Ignoriert Werte ohne Prefix `enc:`
 * - Liefert Plaintext oder null zurück
 */
function safeDecrypt(value) {
  if (value === undefined || value === null) return null;
  if (typeof value !== 'string') value = String(value);
  return decrypt(value);
}

/**
 * 🔑 Passwort-Generator
 * - Verwendet base64url-Sicherheitsformat
 */
function createSecurePassword(length = 16) {
  return generateSecurePassword(length);
}

module.exports = {
  encrypt: safeEncrypt,
  decrypt: safeDecrypt,
  generateSecurePassword: createSecurePassword
};
