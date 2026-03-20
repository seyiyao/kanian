#!/usr/bin/env node
/**
 * 🛡️ Phase 9 – Security Audit Scanner
 * Prüft:
 *  - HTTP Security Header (CSP, HSTS, etc.)
 *  - Session-Cookie Flags
 *  - CSRF-Token
 *  - Rate-Limiting
 */

process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0'; // ⬅️ erlaubt self-signed HTTPS

const axios = require('axios').default;
const chalk = require('chalk');
const tough = require('tough-cookie');
const { CookieJar } = tough;
const { wrapper } = require('axios-cookiejar-support');
const ora = require('ora');

const BASE_URL = process.env.AUDIT_URL || 'https://localhost:3000';
const AUDIT_ENDPOINTS = {
  root: '/',
  login: '/login',
  csrf: '/debug/session-test',
  api: '/api/health'
};

async function runSecurityAudit() {
  const spinner = ora('Starte Security Audit...').start();
  const jar = new CookieJar();

  const client = wrapper(
    axios.create({
      jar,
      withCredentials: true,
      validateStatus: () => true
    })
  );

  try {
    // 1️⃣ HEAD-Request → Header prüfen
    const headRes = await client.head(BASE_URL);
    spinner.succeed(chalk.cyan('Headers abgerufen'));
    const headers = Object.fromEntries(
      Object.entries(headRes.headers).map(([k, v]) => [k.toLowerCase(), v])
    );

    const headerChecks = [
      { key: 'content-security-policy', label: 'CSP aktiv' },
      { key: 'x-frame-options', label: 'X-Frame-Options' },
      { key: 'x-content-type-options', label: 'X-Content-Type-Options' },
      { key: 'strict-transport-security', label: 'HSTS (HTTPS)' },
      { key: 'referrer-policy', label: 'Referrer Policy' }
    ];

    console.log('\n🔐 ' + chalk.bold('HTTP Security Header:'));
    headerChecks.forEach(({ key, label }) => {
      if (headers[key]) {
        console.log('  ✅', label, chalk.gray(`→ ${headers[key]}`));
      } else {
        console.log('  ⚠️', label, chalk.yellow('(nicht gefunden)'));
      }
    });

// 2️⃣ Cookies prüfen

// zuerst eine Seite aufrufen, damit der Server Cookies setzt
await client.get(BASE_URL + AUDIT_ENDPOINTS.root);

const cookieStr = jar.serializeSync().cookies || [];

console.log('\n🍪 ' + chalk.bold('Session-Cookies:'));

if (cookieStr.length === 0) {

  console.log('  ⚠️ Keine Cookies empfangen (evtl. nicht eingeloggt)');

} else {

  cookieStr.forEach((cookie) => {

    const flags = [];

    if (cookie.secure) flags.push('Secure');
    if (cookie.httpOnly) flags.push('HttpOnly');
    if (cookie.sameSite) flags.push(`SameSite=${cookie.sameSite}`);

    console.log(`  ✅ ${cookie.key} (${flags.join(', ')})`);

  });

}

    // 3️⃣ CSRF prüfen
    console.log('\n🧪 ' + chalk.bold('CSRF Token Check:'));
    const csrfRes = await client.get(BASE_URL + AUDIT_ENDPOINTS.csrf);
    const csrfToken =
      csrfRes.data?._csrf ||
      csrfRes.data?.csrfToken ||
      csrfRes.headers['csrf-token'] ||
      csrfRes.headers['x-csrf-token'];

    if (csrfToken) {
      console.log('  ✅ CSRF-Token erkannt');
    } else {
      console.log('  ❌ Kein CSRF-Token gefunden!');
    }

    // 4️⃣ Rate-Limit-Test (Login)
    console.log('\n🚦 ' + chalk.bold('Rate-Limit-Test (Login):'));
    let limitTriggered = false;
    for (let i = 1; i <= 7; i++) {
      const resp = await client.post(BASE_URL + AUDIT_ENDPOINTS.login, {
        username: 'fakeuser',
        password: 'wrongpass'
      });
      if (resp.status === 429) {
        console.log(`  ✅ Rate-Limit ausgelöst bei Versuch ${i}`);
        limitTriggered = true;
        break;
      }
    }
    if (!limitTriggered) {
      console.log('  ⚠️ Kein 429 nach 7 Fehlversuchen – prüfen!');
    }

    console.log('\n✨ ' + chalk.green.bold('Security Audit abgeschlossen.'));
    console.log('------------------------------------------------');
    console.log(
      chalk.cyan('Empfehlung: ') +
        'In CI/CD-Pipeline als Nightly Security-Check ausführen.'
    );
  } catch (err) {
    spinner.fail(chalk.red('Audit fehlgeschlagen: ' + err.message));
    process.exitCode = 1; // ❗ CI-kompatibel (nicht 0 = Fehler)
  }
}

runSecurityAudit();
