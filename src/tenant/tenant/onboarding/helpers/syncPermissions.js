'use strict';
const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');
const Permission = require('../../../models/permission.model');

/**
 * 🔄 Synchronisiert alle Permissions aus der YAML-Datei in die Tenant-DB.
 *  - sucht automatisch unter ./src/docs/permissions.yaml UND ./docs/permissions.yaml
 *  - legt leere Datei an, falls keine existiert
 */
async function syncPermissions(pgClient, tenantId = null) {
  try {
    // 📁 Pfade prüfen
    const srcPath = path.join(__dirname, '../../../../docs/permissions.yaml');
    const rootPath = path.join(process.cwd(), 'docs/permissions.yaml');

    let filePath = fs.existsSync(srcPath) ? srcPath : rootPath;

    // 🧩 Falls keine Datei existiert → automatisch anlegen
    if (!fs.existsSync(filePath)) {
      console.warn(`⚠️ permissions.yaml nicht gefunden. Erstelle Dummy-Datei unter ${rootPath}`);
      const sample = {
        permissions: [
          { key: 'dashboard.view', description: 'Dashboard anzeigen' },
          { key: 'admin.panel.view', description: 'Admin-Panel anzeigen' }
        ]
      };
      fs.mkdirSync(path.dirname(rootPath), { recursive: true });
      fs.writeFileSync(rootPath, yaml.dump(sample), 'utf8');
      filePath = rootPath;
    }

    console.log(`📂 Lade Permissions aus: ${filePath}`);

    // 🧠 YAML lesen
    const yamlData = yaml.load(fs.readFileSync(filePath, 'utf8'));
    const permissions = Array.isArray(yamlData?.permissions) ? yamlData.permissions : [];

    if (!permissions.length) {
      console.warn('⚠️ Keine Permissions in permissions.yaml definiert.');
      return;
    }

    // 🧱 In DB schreiben
    for (const perm of permissions) {
      const key = perm.key?.trim();
      const description = perm.description?.trim() || '';
      if (!key) continue;

      const exists = await pgClient.query(
        'SELECT 1 FROM permissions WHERE key = $1',
        [key]
      );

      if (exists.rowCount === 0) {
        await Permission.create(pgClient, key, description, tenantId);
        console.log(`➕ Added permission: ${key}`);
      }
    }

    console.log(`✅ ${permissions.length} Permissions synchronisiert.`);
  } catch (err) {
    console.error(`❌ Fehler in syncPermissions: ${err.message}`);
  }
}

module.exports = { syncPermissions };
