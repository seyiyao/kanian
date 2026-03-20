// scripts/fix-rollenrechte.mjs
import fs from 'fs';
import path from 'path';
import yaml from 'yaml';
import chalk from 'chalk';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

// Setup
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const yamlPath = path.join(__dirname, '../docs/rollenrechte-enterprise.yaml');
const outputPath = path.join(__dirname, '../docs/rollenrechte-enterprise.cleaned.yaml');

// Definierte Wildcard-Ersetzungen
const wildcardMap = {
  'haustechnik.*': [
    'haustechnik.dashboard.view',
    'haustechnik.logbuch.view',
    'haustechnik.logbuch.create',
    'haustechnik.meldung.view',
    'haustechnik.meldung.create',
    'haustechnik.meldung.edit_own',
    'haustechnik.meldung.manage',
    'haustechnik.wartung.view',
    'haustechnik.wartung.complete',
    'haustechnik.wartung.manage',
    'haustechnik.material.view',
    'haustechnik.material.request',
    'haustechnik.material.check_inventory',
    'haustechnik.material.manage',
    'haustechnik.material.order',
    'haustechnik.reports.export',
    'haustechnik.reports.view'
  ]
};

function mergeAndCleanRoles(rolesYaml) {
  const roleMap = new Map();

  for (const entry of rolesYaml) {
    const name = entry.role.trim();
    const existing = roleMap.get(name) || [];
    const newPerms = (entry.permissions || []).flatMap(p => wildcardMap[p] || [p]);
    roleMap.set(name, [...existing, ...newPerms]);
  }

  const cleaned = [];

  for (const [roleName, permissions] of roleMap.entries()) {
    const uniquePerms = [...new Set(permissions)];
    cleaned.push({
      role: roleName,
      permissions: uniquePerms.sort()
    });
  }

  return cleaned;
}

try {
  if (!fs.existsSync(yamlPath)) {
    console.error(chalk.red('❌ YAML-Datei nicht gefunden!'), yamlPath);
    process.exit(1);
  }

  const yamlContent = fs.readFileSync(yamlPath, 'utf8');
  const parsed = yaml.parse(yamlContent);

  const cleanedRoles = mergeAndCleanRoles(parsed);
  const cleanedYaml = yaml.stringify(cleanedRoles);

  fs.writeFileSync(outputPath, cleanedYaml, 'utf8');
  console.log(chalk.greenBright(`✅ Bereinigt gespeichert unter:`), outputPath);
} catch (err) {
  console.error(chalk.red('❌ Fehler beim Verarbeiten:'), err.message);
  process.exit(1);
}
