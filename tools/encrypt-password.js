#!/usr/bin/env node

/**
 * 🔐 CLI-Tool: Passwort sicher verschlüsseln für tenants.db_password_enc
 *
 * Nutzung:
 *   node src/tools/encrypt-password.js "MeinGeheimesPasswort123!"
 *
 * Voraussetzung:
 *   LOG_ENCRYPTION_KEY in .env gesetzt (32 Zeichen lang)
 */

require('dotenv').config();
const { encrypt, decrypt } = require('../src/core/security/crypto');

const plainPassword = process.argv[2];

if (!plainPassword) {
  console.error('❌ Bitte ein Passwort angeben!');
  console.error('👉 Beispiel: node src/tools/encrypt-password.js "SuperSecret123!"');
  process.exit(1);
}

try {
  // Verschlüsseln
  const encrypted = encrypt(plainPassword);

  console.log('✅ Passwort erfolgreich verschlüsselt:');
  console.log('--------------------------------------');
  console.log(`🔑 Klartext : ${plainPassword}`);
  console.log(`🔒 Encrypted: ${encrypted}`);
  console.log('--------------------------------------');
  console.log('👉 Kopiere den Wert in die Spalte tenants.db_password_enc');

  // Optional: sofort wieder entschlüsseln (nur Test)
  const test = decrypt(encrypted);
  if (test === plainPassword) {
    console.log('✔️ Test erfolgreich: Entschlüsselung stimmt mit Klartext überein.');
  } else {
    console.warn('⚠️ Achtung: Entschlüsselung stimmt NICHT überein!');
  }

} catch (err) {
  console.error('❌ Fehler beim Verschlüsseln:', err.message);
  process.exit(1);
}
