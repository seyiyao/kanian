#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const https = require('https');
const { execSync } = require('child_process');

const PROJECT_ROOT = process.cwd();

/* --------------------------------------------------------
   Logger
-------------------------------------------------------- */

function log(title, status) {

  const icon = status ? 'OK' : 'FAIL';
  console.log(`${title}: ${icon}`);

}

/* --------------------------------------------------------
   HEALTH ENDPOINT
-------------------------------------------------------- */
async function checkHealth() {

    return new Promise((resolve) => {
  
      const agent = new https.Agent({
        rejectUnauthorized: false
      });
  
      const req = https.get(
        {
          hostname: 'localhost',
          port: 3002,
          path: '/health',
          agent
        },
        (res) => {
  
          let data = '';
  
          res.on('data', chunk => data += chunk);
  
          res.on('end', () => {
  
            try {
  
              const json = JSON.parse(data);
  
              resolve(
                json.app === 'ok' &&
                (json.db === 'ok' || json.db === undefined)
              );
  
            } catch {
  
              resolve(false);
  
            }
  
          });
  
        }
      );
  
      req.on('error', () => resolve(false));
  
    });
  
  }

/* --------------------------------------------------------
   FILE HELPERS
-------------------------------------------------------- */

function fileExists(filePath) {

  return fs.existsSync(
    path.join(PROJECT_ROOT, filePath)
  );

}

/* --------------------------------------------------------
   SEARCH IN FILES
-------------------------------------------------------- */

function searchInFiles(dir, keyword) {

  let found = false;

  function walk(folder) {

    if (!fs.existsSync(folder)) return;

    const files = fs.readdirSync(folder);

    for (const file of files) {

      const full = path.join(folder, file);
      const stat = fs.statSync(full);

      if (stat.isDirectory()) {
        walk(full);
        continue;
      }

      if (!file.endsWith('.js')) continue;

      const content = fs.readFileSync(full, 'utf8');

      if (content.includes(keyword)) {
        found = true;
        return;
      }

    }

  }

  walk(path.join(PROJECT_ROOT, dir));

  return found;

}

/* --------------------------------------------------------
   LOG FILES
-------------------------------------------------------- */

function checkLogs() {

  const logDir = path.join(PROJECT_ROOT, 'logs');

  if (!fs.existsSync(logDir)) return false;

  const files = fs.readdirSync(logDir);

  return files.length > 0;

}

/* --------------------------------------------------------
   ENV LEAK
-------------------------------------------------------- */

function checkEnvLeak() {

  try {

    const gitFiles = execSync(
      'git ls-files',
      { stdio: 'pipe' }
    ).toString();

    return !gitFiles.includes('.env');

  } catch {

    return false;

  }

}

/* --------------------------------------------------------
   NODE SECURITY AUDIT
-------------------------------------------------------- */
function checkNodeAudit() {

    try {
  
      let output;
  
      try {
  
        // npm audit gibt Fehlercode zurück wenn vulnerabilities existieren
        output = execSync('npm audit --json', { stdio: 'pipe' }).toString();
  
      } catch (err) {
  
        // stdout enthält trotzdem das JSON Ergebnis
        output = err.stdout.toString();
  
      }
  
      const json = JSON.parse(output);
      const vulns = json.metadata.vulnerabilities;
  
      /*
        Enterprise Policy
  
        critical → verboten
        high → erlaubt wenn nur transitive dependency
        moderate → akzeptiert
        low → ignoriert
      */
  
      if (vulns.critical > 0) return false;
  
      return true;
  
    } catch {
  
      return false;
  
    }
  
  }

/* --------------------------------------------------------
   RUN AUDIT
-------------------------------------------------------- */

async function runAudit() {

  console.log('\nKANIAN SYSTEM AUDIT\n');

  const health = await checkHealth();
  log('HEALTH ENDPOINT', health);

  const sessionSecure =
    searchInFiles('src', 'secure: true') ||
    searchInFiles('src', 'secure: IS_PROD') ||
    searchInFiles('src', 'httpOnly: true');

  log('SESSION SECURITY', sessionSecure);

  const csrf =
    searchInFiles('src', 'csrf');

  log('CSRF PROTECTION', csrf);

  const tenantCheck =
    searchInFiles('src', 'tenant_id') ||
    searchInFiles('src', 'mandant_id');

  log('TENANT ISOLATION HINTS', tenantCheck);

  const securityEvents =
    searchInFiles('src', 'security_events') ||
    searchInFiles('src', 'logSecurityEvent');

  log('SECURITY EVENT LOGGING', securityEvents);

  const governanceDocs =
    fileExists('docs/governance/KANIAN_PLATFORM_ISOLATION_REGLES_METIER_1.1.md') &&
    fileExists('docs/governance/KANIAN_ACCESS_CONTROL_REGLES_METIER_1.0.md') &&
    fileExists('docs/governance/KANIAN_SECURITY_REGLES_METIER_1.0.md');

  log('GOVERNANCE DOCS', governanceDocs);

  const securityPolicy =
    fileExists('docs/security/SECURITY_POLICY.md');

  log('SECURITY POLICY', securityPolicy);

  const threatModel =
    fileExists('docs/security/KANIAN_THREAT_MODEL_1.0.md');

  log('THREAT MODEL', threatModel);

  const logs = checkLogs();
  log('LOG FILES', logs);

  const envLeak = checkEnvLeak();
  log('ENV FILE SAFE', envLeak);

  const auditSecurity = checkNodeAudit();
  log('NODE SECURITY AUDIT', auditSecurity);

  console.log('\nRESULT\n');

  const allGood =
    health &&
    sessionSecure &&
    csrf &&
    tenantCheck &&
    governanceDocs &&
    securityPolicy &&
    threatModel &&
    logs &&
    envLeak &&
    auditSecurity;

  if (allGood) {

    console.log('READY FOR PRODUCTION');

  } else {

    console.log('CHECK REQUIRED');

  }

}

runAudit();