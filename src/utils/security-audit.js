const fs = require('fs');
const path = require('path');
const glob = require('glob');

function findCriticalFiles(baseDir) {
  const criticalPatterns = [
    '.env',
    'server.js',
    'src/shared/middleware/*.js',
    'src/modules/**/controllers/*.js',
    'src/modules/**/routes/*.js',
    'src/modules/**/services/*.js',
    'src/core/database/*.js',
    'src/utils/*.js',
    'views/**/*.ejs',
  ];

  let results = [];

  for (const pattern of criticalPatterns) {
    const files = glob.sync(pattern, { cwd: baseDir, absolute: true });
    results = results.concat(files);
  }

  return results;
}

function checkFileContent(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');

  const checks = [
    { keyword: 'express-session', description: 'Session Handling' },
    { keyword: 'helmet', description: 'Helmet Security Headers' },
    { keyword: 'csrf', description: 'CSRF Protection' },
    { keyword: 'dotenv', description: 'Environment Variables' },
    { keyword: 'passport', description: 'Authentication (Passport.js)' },
    { keyword: 'jsonwebtoken', description: 'JWT Token Handling' },
    { keyword: 'bcrypt', description: 'Password Hashing (bcrypt)' },
    { keyword: 'sanitize', description: 'Input Sanitization' },
    { keyword: 'cors', description: 'CORS Settings' },
    { keyword: 'rate-limit', description: 'Rate Limiting' },
    { keyword: 'multer', description: 'File Upload Handling (multer)' },
    { keyword: 'sentry', description: 'Error Tracking (Sentry)' },
  ];

  const findings = [];

  for (const check of checks) {
    if (content.includes(check.keyword)) {
      findings.push(check.description);
    }
  }

  return findings;
}

function auditSecurity(baseDir) {
  console.log('🔍 Starte Security Audit...\n');

  const criticalFiles = findCriticalFiles(baseDir);

  if (criticalFiles.length === 0) {
    console.log('⚠️ Keine sicherheitskritischen Dateien gefunden.');
    return;
  }

  for (const file of criticalFiles) {
    const findings = checkFileContent(file);
    if (findings.length > 0) {
      console.log(`🛡️  ${path.relative(baseDir, file)}`);
      findings.forEach(f => console.log(`   → Enthält: ${f}`));
    } else {
      console.log(`⚠️  ${path.relative(baseDir, file)} — Keine Sicherheitsmaßnahmen gefunden`);
    }
  }

  console.log('\n✅ Audit abgeschlossen.');
}

auditSecurity(path.resolve(__dirname, '../../'));
