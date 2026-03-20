const fs = require('fs');
const path = require('path');
const os = require('os');
const { generateCSV } = require('../../utils/csvGenerator');
const { generateXLSX } = require('../../utils/xlsxGenerator');

function getTenantBiDir(slug) {
  const dir = path.join(os.tmpdir(), 'kanian_exports', slug, 'bi');
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

exports.exportDataset = async (datasetName, rows, tenantSlug, format = 'xlsx') => {
  const dir = getTenantBiDir(tenantSlug);
  const ext = format === 'csv' ? 'csv' : 'xlsx';
  const filePath = path.join(dir, `${datasetName}-${Date.now()}.${ext}`);

  if (format === 'csv') {
    await generateCSV(rows, filePath);
  } else {
    await generateXLSX(rows, filePath);
  }

  console.log(`[biExport] ✅ BI-Dataset exportiert (${format}) → ${filePath}`);
  return filePath;
};

// Optionale REST-Push-Integration
exports.pushToBiEndpoint = async (dataset, endpointUrl, token) => {
  const axios = require('axios');
  await axios.post(endpointUrl, dataset, {
    headers: { Authorization: `Bearer ${token}` }
  });
  console.log('[biExport] 📤 Dataset erfolgreich an BI-Endpunkt gesendet');
};
