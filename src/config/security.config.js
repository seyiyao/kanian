'use strict';
// ❌ kein dotenv hier!
const crypto = require('crypto');
/**
 * 📁 src/config/security.config.js
 * Vereinheitlichte Sicherheitskonfiguration (ISO 27001-konform)
 */

function isValidBase64Key(key) {
  try {
    const buf = Buffer.from(key, 'base64');
    return buf.length === 32;
  } catch {
    return false;
  }
}

const securityConfig = {
  env: process.env.NODE_ENV || 'development',
  isProd: process.env.NODE_ENV === 'production',
  isDev: process.env.NODE_ENV === 'development',
  isTest: process.env.NODE_ENV === 'test',

  sessionSecret: process.env.SESSION_SECRET,
  jwtSecret: process.env.JWT_SECRET,
  apiSecret: process.env.API_SECRET,
  logEncryptionKey: process.env.LOG_ENCRYPTION_KEY_BASE64,
  encryptAudit: process.env.ENCRYPT_AUDIT === 'true',
  forceHttp: process.env.FORCE_HTTP === 'true',

  /** 🔒 Validierung kritischer Keys */
  validate() {
    const errors = [];
    if (!this.sessionSecret) errors.push('SESSION_SECRET fehlt');
    if (!this.jwtSecret) errors.push('JWT_SECRET fehlt');
    if (!this.apiSecret) errors.push('API_SECRET fehlt');

    if (!this.logEncryptionKey) {
      errors.push('LOG_ENCRYPTION_KEY_BASE64 fehlt');
    } else if (!isValidBase64Key(this.logEncryptionKey)) {
      errors.push('LOG_ENCRYPTION_KEY_BASE64 ist ungültig (nicht 32 Byte Base64)');
    }

    if (errors.length) {
      console.error('❌ Sicherheitskonfiguration unvollständig:\n- ' + errors.join('\n- '));
      process.exit(1);
    }

    console.log('✅ Security-Config validiert.');
  },

  /** 🍪 Einheitliche Cookie-Optionen */
cookieOptions() {
  return {
    httpOnly: true,
    secure: !this.forceHttp,
    sameSite: 'lax',
    maxAge: 1000 * 60 * 60 * 2,
    ...(process.env.NODE_ENV === 'production'
      ? { domain: process.env.COOKIE_DOMAIN }
      : {})  };
}

};

module.exports = securityConfig;
