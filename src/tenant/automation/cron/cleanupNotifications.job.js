// 📁 src/jobs/cleanupNotifications.job.js
module.exports = async function cleanupNotifications({ tenant, pgClient }) {
  try {
const res = await pgClient.query(`
  DELETE FROM notifications
  WHERE id IN (
    SELECT id FROM notifications
    WHERE created_at < NOW() - INTERVAL '30 days'
    LIMIT 5000
  )
`);

    if (res.rowCount > 0) {
      console.log(`🧹 ${tenant.slug}: ${res.rowCount} alte Notifications gelöscht.`);
    }
  } catch (err) {
    console.error(`❌ Cleanup-Fehler (${tenant.slug}):`, err.message);
  }
};
