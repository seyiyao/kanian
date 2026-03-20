// src/tenant/models/team.model.js

const { isUUID } = require('../../utils/type.utils');

const Team = {};


// ======================================================
// 🔍 ALLE TEAMS EINES TENANTS
// ======================================================

Team.getAllByTenant = async (pgClient, tenantId) => {

  if (!isUUID(tenantId))
    throw new Error('❌ Ungültige tenant_id');

  const res = await pgClient.query(
    `
    SELECT id, name
    FROM teams
    WHERE tenant_id = $1
    ORDER BY name ASC
    `,
    [tenantId]
  );

  return res.rows;

};


// ======================================================
// ➕ TEAM ERSTELLEN
// ======================================================
Team.create = async (pgClient, name, description, tenantId) => {

  if (!isUUID(tenantId))
    throw new Error('❌ Ungültige tenant_id');

  const res = await pgClient.query(
    `
    INSERT INTO teams
      (name, description, tenant_id)
    VALUES
      ($1, $2, $3)
    RETURNING id
    `,
    [name, description || null, tenantId]
  );

  return res.rows[0].id;

};

// ======================================================
// 📋 TEAMS EINES BENUTZERS
// ======================================================

Team.getTeamsForUser = async (pgClient, userId) => {

  if (!isUUID(userId))
    throw new Error('❌ Ungültige Benutzer-ID');

  const res = await pgClient.query(
    `
    SELECT
      t.id,
      t.name,
      ut.role
    FROM teams t
    JOIN user_teams ut
      ON ut.team_id = t.id
    WHERE ut.user_id = $1
    ORDER BY t.name
    `,
    [userId]
  );

  return res.rows;

};


// ======================================================
// 📋 ROLLEN EINES TEAMS
// ======================================================

Team.getRolesForTeam = async (pgClient, teamId) => {

  if (!isUUID(teamId))
    throw new Error('❌ Ungültige Team-ID');

  const res = await pgClient.query(
    `
    SELECT
      r.id,
      r.name
    FROM roles r
    JOIN team_roles tr
      ON tr.role_id = r.id
    WHERE tr.team_id = $1
    ORDER BY r.name
    `,
    [teamId]
  );

  return res.rows;

};


// ======================================================
// ➕ TEAMROLLEN SETZEN
// ======================================================

Team.assignRolesToTeam = async (pgClient, teamId, roleIds) => {

  if (!isUUID(teamId))
    throw new Error('❌ Ungültige Team-ID');

  await pgClient.query(
    'DELETE FROM team_roles WHERE team_id = $1',
    [teamId]
  );

  if (!Array.isArray(roleIds)) return;

  for (const rid of roleIds) {

    if (!isUUID(rid))
      throw new Error('❌ Ungültige Rollen-ID');

    await pgClient.query(
      `
      INSERT INTO team_roles
        (team_id, role_id)
      VALUES
        ($1, $2)
      `,
      [teamId, rid]
    );

  }

};


// ======================================================
// ➕ USER TEAMS SETZEN
// ======================================================

Team.assignUserWithRoles = async (pgClient, userId, teamIds) => {

  if (!isUUID(userId))
    throw new Error('❌ Ungültige Benutzer-ID');

  await pgClient.query(
    'DELETE FROM user_teams WHERE user_id = $1',
    [userId]
  );

  if (!Array.isArray(teamIds)) return;

  for (const tid of teamIds) {

    if (!isUUID(tid))
      throw new Error('❌ Ungültige Team-ID');

    await pgClient.query(
      `
      INSERT INTO user_teams
        (user_id, team_id, role)
      VALUES
        ($1, $2, 'member')
      `,
      [userId, tid]
    );

  }

};


// ======================================================
// 🔄 ROLLEN NEU ANWENDEN
// ======================================================
// Aktuell bewusst leer, da Rollen nicht mehr direkt
// auf Benutzer geschrieben werden.

Team.applyRolesToAllMembers = async () => {

  return;

};


// ======================================================
// 👥 MITGLIEDER EINES TEAMS
// ======================================================

Team.getMembers = async (pgClient, teamId) => {

  if (!isUUID(teamId))
    throw new Error('❌ Ungültige Team-ID');

  const res = await pgClient.query(
    `
    SELECT
      u.id,
      u.name,
      u.email,
      ut.role
    FROM user_teams ut
    JOIN users u
      ON u.id = ut.user_id
    WHERE ut.team_id = $1
    ORDER BY u.name
    `,
    [teamId]
  );

  return res.rows;

};


// ======================================================
// ➕ MITGLIED HINZUFÜGEN
// ======================================================

Team.addMember = async (pgClient, teamId, userId, role = 'member') => {

  if (!isUUID(teamId) || !isUUID(userId))
    throw new Error('❌ Ungültige UUID');

  await pgClient.query(
    `
    INSERT INTO user_teams
      (user_id, team_id, role)
    VALUES
      ($1, $2, $3)
    ON CONFLICT (user_id, team_id)
    DO UPDATE SET role = EXCLUDED.role
    `,
    [userId, teamId, role]
  );

};


// ======================================================
// ❌ MITGLIED ENTFERNEN
// ======================================================

Team.removeMember = async (pgClient, teamId, userId) => {

  if (!isUUID(teamId) || !isUUID(userId))
    throw new Error('❌ Ungültige UUID');

  await pgClient.query(
    `
    DELETE FROM user_teams
    WHERE team_id = $1
      AND user_id = $2
    `,
    [teamId, userId]
  );

};


// ======================================================
// 🔄 TEAMROLLE SETZEN
// ======================================================

Team.setMemberRole = async (pgClient, teamId, userId, role) => {

  if (!['member', 'lead'].includes(role))
    throw new Error('❌ Ungültige Rolle');

  await pgClient.query(
    `
    UPDATE user_teams
    SET role = $3
    WHERE team_id = $1
      AND user_id = $2
    `,
    [teamId, userId, role]
  );

};


// ======================================================
// 👤 IST USER IM TEAM
// ======================================================

Team.isUserInTeam = async (pgClient, teamId, userId) => {

  if (!isUUID(teamId) || !isUUID(userId))
    return false;

  const res = await pgClient.query(
    `
    SELECT 1
    FROM user_teams
    WHERE team_id = $1
      AND user_id = $2
    `,
    [teamId, userId]
  );

  return res.rowCount > 0;

};


// ======================================================
// ⭐ IST TEAMLEITUNG
// ======================================================

Team.isTeamLead = async (pgClient, teamId, userId) => {

  if (!isUUID(teamId) || !isUUID(userId))
    return false;

  const res = await pgClient.query(
    `
    SELECT 1
    FROM user_teams
    WHERE team_id = $1
      AND user_id = $2
      AND role = 'lead'
    `,
    [teamId, userId]
  );

  return res.rowCount > 0;

};


module.exports = Team;