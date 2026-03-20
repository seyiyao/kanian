// scripts/scan-permissions.js
const fs = require('fs');
const path = require('path');

function getAllFilesRecursive(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  for (const file of list) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    if (stat && stat.isDirectory() && !filePath.includes('node_modules')) {
      results = results.concat(getAllFilesRecursive(filePath));
    } else {
      results.push(filePath);
    }
  }
  return results;
}

const baseDir = path.join(__dirname, '../src');
const allFiles = getAllFilesRecursive(baseDir).filter(f => f.endsWith('.js') || f.endsWith('.ejs'));

const permissions = new Set();
for (const filePath of allFiles) {
  const content = fs.readFileSync(filePath, 'utf-8');
  const matches = content.match(/['"]([a-z0-9_.-]+)['"]/g) || [];
  matches.forEach(m => permissions.add(m.replace(/['"]/g, '')));
}

console.log('Gefundene mögliche Permission-Keys:');
console.log([...permissions].sort().join('\n'));
