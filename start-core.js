'use strict';

require('./src/infrastructure/env/loadEnv');
console.log('ENV CHECK:', {
  SESSION_SECRET: !!process.env.SESSION_SECRET,
  JWT_SECRET: !!process.env.JWT_SECRET,
  API_SECRET: !!process.env.API_SECRET,
  LOG_KEY: !!process.env.LOG_ENCRYPTION_KEY_BASE64
});
require('module-alias/register');

const securityConfig = require('./src/config/security.config');
securityConfig.validate();

const app = require('./app-core');
const PORT = Number(process.env.CORE_PORT || 3000);

app.listen(PORT, () => {
  console.log('──────────────────────────────────────────────');
  console.log(`🚀 CORE läuft unter http://core.localhost:${PORT}`);
  console.log('🔐 Session-Cookie: core.sid');
  console.log('──────────────────────────────────────────────');
});