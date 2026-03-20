// 📁 src/utils/type.utils.js
const validator = require('validator');

// 🔒 Sichere UUID-Validierung (RFC4122-konform, alle Versionen)
function isUUID(value) {
  return typeof value === 'string' && validator.isUUID(value);
}

module.exports = { isUUID };
