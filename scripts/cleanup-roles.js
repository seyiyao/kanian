// scripts/cleanup-roles.js
const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');

const rolesFile = path.join(__dirname, '../docs/roles.yaml');

try {
  const raw = fs.readFileSync(rolesFile, 'utf8');
  const data = yaml.load(raw);

  if (!data.roles || !Array.isArray(data.roles)) {
    throw new Error('roles.yaml enthält kein gültiges "roles"-Array');
  }

  // Deduplizieren & sortieren
  const uniqueRoles = Array.from(
    new Set(data.roles.map(r => r.name.trim()))
  ).sort((a, b) => a.localeCompare(b, 'de'));

  const cleaned = { roles: uniqueRoles.map(name => ({ name })) };

  // Zurückschreiben
  const yamlStr = yaml.dump(cleaned, { lineWidth: -1, noRefs: true });
  fs.writeFileSync(rolesFile, yamlStr, 'utf8');

  console.log(`✅ roles.yaml bereinigt – ${uniqueRoles.length} eindeutige Rollen gespeichert.`);
} catch (err) {
  console.error('❌ Fehler beim Bereinigen von roles.yaml:', err.message);
  process.exit(1);
}
