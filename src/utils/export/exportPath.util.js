const fs = require('fs');
const path = require('path');
const os = require('os');

function getTempExportPath(filename, tenantSlug = 'defaultTenant') {
  if (!filename) {
    throw new Error('❌ Filename für Export fehlt');
  }

  const safeTenant = String(tenantSlug || 'defaultTenant')
    .replace(/[^a-zA-Z0-9_-]/g, '');

  const dir = path.join(os.tmpdir(), 'kanian_exports', safeTenant);

  fs.mkdirSync(dir, { recursive: true });

  return path.join(dir, filename);
}

module.exports = {
  getTempExportPath
};