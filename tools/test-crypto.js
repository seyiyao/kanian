require('dotenv').config();
const { encrypt, decrypt } = require('../src/core/security/crypto');

console.log('==============================');
console.log('🔑 Test: crypto.js');
console.log('==============================');

// Test-Secret
const secret = 'Sanovia2025!';
console.log('Original:', secret);

// Verschlüsseln
const enc = encrypt(secret);
console.log('Verschlüsselt:', enc);

// Entschlüsseln
const dec = decrypt(enc);
console.log('Entschlüsselt:', dec);

// Typ prüfen
console.log('Typ nach decrypt:', typeof dec);
if (typeof dec !== 'string') {
  console.error('❌ FEHLER: decrypt liefert keinen String!');
  process.exit(1);
}

// Vergleich
if (dec === secret) {
  console.log('✅ Test bestanden: encrypt/decrypt symmetrisch & String');
} else {
  console.error('❌ FEHLER: decrypt-Ergebnis stimmt nicht mit Input überein!');
  process.exit(1);
}
