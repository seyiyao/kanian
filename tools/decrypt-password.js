#!/usr/bin/env node

/**
 * 🔓 CLI-Tool: Passwort aus tenants.db_password_enc entschlüsseln
 *
 * Nutzung:
 *   node tools/decrypt-password.js "iv:encryptedHex"
 *
 * Voraussetzung:
 *   LOG_ENCRYPTION_KEY in .env gesetzt (32 Zeichen lang)
 */

require('dotenv').config();
const { decrypt } = require('../src/core/security/crypto');

const encryptedPassword = process.argv[2];

if (!encryptedPassword) {
  console.error('❌ Bitte ein verschlüsseltes Passwort angeben!');
  console.error('👉 Beispiel: node tools/decrypt-password.js "7dd6c150531e108d...:73f100a294d8..."');
  process.exit(1);
}

try {
  const plain = decrypt(encryptedPassword);

  console.log('✅ Passwort erfolgreich entschlüsselt:');
  console.log('--------------------------------------');
  console.log(`🔒 Encrypted: ${encryptedPassword}`);
  console.log(`🔑 Klartext : ${plain}`);
  console.log('--------------------------------------');

} catch (err) {
  console.error('❌ Fehler beim Entschlüsseln:', err.message);
  process.exit(1);
}
