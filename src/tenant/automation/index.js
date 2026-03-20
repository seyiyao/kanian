// 📁 src/core/automation/index.js
const { registerCoreJobs } = require('./scheduler');

function initAutomation() {
  registerCoreJobs();
  console.log('⚙️ Automation initialisiert (Cronjobs + Notify)');
}

module.exports = { initAutomation };
