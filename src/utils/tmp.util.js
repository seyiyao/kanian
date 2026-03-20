// 📁 src/utils/tmp.util.js
const fs = require('fs');
const path = require('path');
const os = require('os');

function getTempExportPath(filename, tenantSlug='defaultTenant') {
  const dir = path.join(os.tmpdir(), 'kanian_exports', tenantSlug);
  fs.mkdirSync(dir, { recursive: true });
  return path.join(dir, filename);
}
module.exports = { getTempExportPath };
