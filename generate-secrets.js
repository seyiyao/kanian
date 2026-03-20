// Schnell sichere Zufallswerte erzeugen
const crypto = require('crypto');

function generateBase64(length = 32) {
  return crypto.randomBytes(length).toString('base64');
}

console.log('SESSION_SECRET =', generateBase64(64));
console.log('JWT_SECRET =', generateBase64(64));
console.log('API_SECRET =', generateBase64(32));
console.log('LOG_ENCRYPTION_KEY_BASE64 =', generateBase64(32));
