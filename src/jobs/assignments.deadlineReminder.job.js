// 📅 src/jobs/deadlineReminder.job.js
const dayjs = require('dayjs');
const { sendNotification } = require('../tenant/services/notification.service');

module.exports = async function deadlineReminderJob({ tenant, pgClient }) {
  console.log(`⏰ Deadline-Reminder läuft für Tenant ${tenant.slug}`);

  const { rows: upcoming } = await pgClient.query(
    `SELECT a.id as assignment_id, a.title, d.user_id, d.custom_deadline
     FROM training_assignment_deadlines d
     JOIN training_assignments a ON d.assignment_id = a.id
     WHERE d.custom_deadline > NOW()
       AND d.custom_deadline < NOW() + interval '2 days'`
  );

  for (const row of upcoming) {
    await sendNotification({
      pgClient,
      userId: row.user_id,
      message: `⏰ Erinnerung: Aufgabe "${row.title}" endet am ${dayjs(row.custom_deadline).format('DD.MM.YYYY HH:mm')}.`,
      link: `/training/assignments/${row.assignment_id}`
    });
  }
};
