// src/utils/security-checker.js

function checkSecuritySetup(app) {
  const results = [];

  // 1. Environment Variables
  const requiredEnvVars = ['SESSION_SECRET', 'MAIL_USER'];
  requiredEnvVars.forEach(envVar => {
    results.push({
      check: `Environment Variable: ${envVar}`,
      success: !!process.env[envVar],
    });
  });

  // 2. Check if app has CSRF Middleware
  const router = app._router;
  if (!router || !router.stack) {
    results.push({
      check: 'CSRF Protection Middleware',
      success: false,
      note: 'Router Stack not initialized (no middlewares registered yet?)',
    });
  } else {
    const csrfMiddleware = router.stack.some(layer => {
      return layer.name === 'csrf' || (layer.handle && layer.handle.name === 'csrf');
    });
    results.push({
      check: 'CSRF Protection Middleware',
      success: csrfMiddleware,
    });
  }

  // 3. Check if session secret is strong enough
  const sessionSecret = process.env.SESSION_SECRET || '';
  results.push({
    check: 'Session Secret Strength (>= 32 characters)',
    success: sessionSecret.length >= 32,
    note: `Current length: ${sessionSecret.length}`,
  });

  // 4. Check if secure cookies are enforced (only for production)
  const isSecureCookies = process.env.NODE_ENV === 'production'
    ? (app.get('trust proxy') && app.get('settings') && app.get('settings').cookie && app.get('settings').cookie.secure)
    : true; // Skip for dev
  results.push({
    check: 'Secure Cookies (HTTPS)',
    success: isSecureCookies,
    note: process.env.NODE_ENV === 'production' ? 'Production environment' : 'Skipped (development mode)',
  });

  // 5. Helmet Integration (basic headers protection)
  if (!router || !router.stack) {
    results.push({
      check: 'Helmet Middleware',
      success: false,
      note: 'Router Stack not initialized (no middlewares registered yet?)',
    });
  } else {
    const helmetLoaded = router.stack.some(layer => {
      return layer.name && layer.name.includes('helmet');
    });
    results.push({
      check: 'Helmet Middleware',
      success: helmetLoaded,
    });
  }

  // 6. Rate Limiter (e.g., express-rate-limit)
  if (!router || !router.stack) {
    results.push({
      check: 'Rate Limiter Middleware',
      success: false,
      note: 'Router Stack not initialized (no middlewares registered yet?)',
    });
  } else {
    const rateLimitLoaded = router.stack.some(layer => {
      return layer.name && layer.name.includes('rateLimit');
    });
    results.push({
      check: 'Rate Limiter Middleware',
      success: rateLimitLoaded,
    });
  }

  // 7. Content Security Policy (CSP)
  if (!router || !router.stack) {
    results.push({
      check: 'Content Security Policy (CSP) headers',
      success: false,
      note: 'Router Stack not initialized (no middlewares registered yet?)',
    });
  } else {
    const hasCSP = router.stack.some(layer => {
      if (!layer.handle || typeof layer.handle !== 'function') return false;
      const fnString = layer.handle.toString();
      return fnString.includes('Content-Security-Policy') || fnString.includes('contentSecurityPolicy');
    });
    results.push({
      check: 'Content Security Policy (CSP) headers',
      success: hasCSP,
    });
  }

  // 8. CORS Enabled (optional but good)
  if (!router || !router.stack) {
    results.push({
      check: 'CORS Middleware',
      success: false,
      note: 'Router Stack not initialized (no middlewares registered yet?)',
    });
  } else {
    const corsEnabled = router.stack.some(layer => {
      return layer.name && layer.name.includes('corsMiddleware');
    });
    results.push({
      check: 'CORS Middleware',
      success: corsEnabled,
    });
  }

  return results;
}

function printSecurityReport(results) {
  console.log('\n🛡️  Security Self-Check Report:\n');
  results.forEach(item => {
    const status = item.success ? '✅ OK' : '❌ FEHLT';
    console.log(`${status}  ${item.check}${item.note ? ' — ' + item.note : ''}`);
  });
  console.log('\n');
}

// Wenn das Skript direkt ausgeführt wird:
if (require.main === module) {
  const express = require('express');
  const app = express();

  console.log('🔍 Starte Standalone Security Self-Check...');

  try {
    const results = checkSecuritySetup(app);
    printSecurityReport(results);
  } catch (err) {
    console.error('❌ Fehler beim Check:', err.message);
  }
}

module.exports = {
  checkSecuritySetup,
  printSecurityReport,
};
