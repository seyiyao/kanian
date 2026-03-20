// src/core/logger/index.js
// Reexportiert alle Logger-Funktionen (damit require('core/logger') überall funktioniert)

const auditLogger = require('@infrastructure/audit/audit-client');

module.exports = {
  ...auditLogger,
  info: console.info.bind(console),
  error: console.error.bind(console),
  warn: console.warn.bind(console)
};
