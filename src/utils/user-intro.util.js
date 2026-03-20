const { isUUID } = require('./type.utils');

async function hasSeenTasksIntro(pgClient, userId) {
  if (!isUUID(userId)) return true;

  const res = await pgClient.query(
    'SELECT tasks_intro_seen FROM user_meta WHERE user_id = $1',
    [userId]
  );
  return res.rows[0]?.tasks_intro_seen === true;
}

async function markTasksIntroSeen(pgClient, userId) {
  if (!isUUID(userId)) return;

  await pgClient.query(`
    INSERT INTO user_meta (user_id, tasks_intro_seen)
    VALUES ($1, true)
    ON CONFLICT (user_id)
    DO UPDATE SET
      tasks_intro_seen = true,
      updated_at = NOW()
  `, [userId]);
}

module.exports = {
  hasSeenTasksIntro,
  markTasksIntroSeen
};
