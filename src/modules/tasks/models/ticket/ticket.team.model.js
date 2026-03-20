// 📄 ticket.team.model.js
const { isUUID } = require('@utils/type.utils');

/**
 * 👥 Prüfen, ob User im Team ist
 */
async function isUserInTeam(client, teamId, userId) {
  if (!isUUID(teamId) || !isUUID(userId)) return false;

  const { rows } = await client.query(
    `
    SELECT 1
    FROM user_teams
    WHERE team_id = $1
      AND user_id = $2
    LIMIT 1
    `,
    [teamId, userId]
  );

  return !!rows[0];
}

/**
 * ⭐ Prüfen, ob User Teamlead ist
 */
async function isTeamLead(client, teamId, userId) {
  if (!isUUID(teamId) || !isUUID(userId)) return false;

  const { rows } = await client.query(
    `
    SELECT 1
    FROM user_teams
    WHERE team_id = $1
      AND user_id = $2
      AND role = 'lead'
    LIMIT 1
    `,
    [teamId, userId]
  );

  return !!rows[0];
}

module.exports = {
  isUserInTeam,
  isTeamLead
};
