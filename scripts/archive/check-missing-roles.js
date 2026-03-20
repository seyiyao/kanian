const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');

const EJS_DIR = path.resolve(__dirname, '../src/modules/leadership-reports/views');
const YAML_PATH = path.resolve(__dirname, '../docs/rollenrechte-enterprise.yaml');

function extractRolesFromEJS() {
  const files = fs.readdirSync(EJS_DIR);
  const formFiles = files.filter(f => f.startsWith('form-leadership-report.') && f.endsWith('.ejs'));

  const roles = formFiles
    .map(f => f.replace('form-leadership-report.', '').replace('.ejs', ''))
    .filter(r => r !== 'ejs'); // exclude fallback

  return [...new Set(roles)];
}

function extractRolesFromYAML() {
  const yamlContent = fs.readFileSync(YAML_PATH, 'utf8');
  const parsed = yaml.load(yamlContent);

  const permissions = parsed
    .flatMap(entry => entry.permissions || [])
    .filter(p => p.startsWith('leadership.'));

  const roles = new Set();

  permissions.forEach(p => {
    const match = p.match(/^leadership\.(?:write|view)\.(.+)$/);
    if (match) roles.add(match[1]);
  });

  return [...roles];
}

function runCheck() {
  const ejsRoles = extractRolesFromEJS();
  const yamlRoles = extractRolesFromYAML();

  const missing = ejsRoles.filter(r => !yamlRoles.includes(r));

  console.log('🔍 Rollen aus EJS-Dateien:', ejsRoles.sort());
  console.log('✅ Rollen aus YAML-Datei:', yamlRoles.sort());

  if (missing.length > 0) {
    console.warn('\n❌ Diese Rollen fehlen im YAML (rollenrechte-enterprise.yaml):');
    missing.forEach(r => {
      console.log(`- leadership.write.${r}`);
      console.log(`- leadership.view.${r}`);
    });
  } else {
    console.log('\n✅ Alle Rollen aus EJS sind im YAML erfasst.');
  }
}

runCheck();
