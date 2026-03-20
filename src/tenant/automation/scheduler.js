// 📁 src/core/automation/scheduler.js
const cron = require('node-cron');
const { registerRecurringTasks } = require('./cron/recurringTasks');
const { registerSlaChecker } = require('./cron/slaChecker');
const cleanupNotifications = require('./cron/cleanupNotifications.job');
const { registerArchiveJob } = require('./cron/archiveOldTickets.job');
const { registerPackageAuditJob } = require('./cron/packageAudit.job');

function registerCoreJobs() {
  registerRecurringTasks();
  registerSlaChecker();
  registerArchiveJob();   // ← nur EINMAL
  registerPackageAuditJob();
  cron.schedule('0 3 * * *', cleanupNotifications);

  console.log('✅ Core Cronjobs registriert (+ Auto-Audit & Cleanup)');
}


module.exports = { registerCoreJobs };
