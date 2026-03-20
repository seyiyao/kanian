const Team = require('@tenant/models/team.model');
const User = require('@tenant/models/user-admin.model');
const { isUUID } = require('@utils/type.utils');

const audit = require('@utils/audit/audit.helper');
const { EventType } = require('@shared/logging/event-types');

// ======================================================
// 👥 TEAM MEMBERS DRAWER LADEN
// ======================================================

exports.showMembers = async (req, res) => {

  const { id: teamId } = req.params;

  if (!isUUID(teamId))
    return res.status(400).send('Ungültige Team-ID');

  try {

    const tenantId =
      req.session.tenantUser.tenant_id;

    const members =
      await Team.getMembers(
        req.pgClient,
        teamId
      );

      const users =
      (await User.getAll(
        req.pgClient,
        tenantId
      ))
      .filter(u => u.system_role !== 'admin');

    res.render(
      'admin-team-members',
      {
        layout: false,
        teamId,
        members,
        users,
        csrfToken: req.csrfToken(),
        message: req.session.message || null
      }
    );

    delete req.session.message;

  } catch (err) {

    console.error(
      '❌ Fehler showMembers:',
      err
    );

    res
      .status(500)
      .send('Fehler beim Laden der Teammitglieder');

  }

};


// ======================================================
// ➕ MITGLIED HINZUFÜGEN / ROLLE SETZEN
// ======================================================

exports.addOrUpdateMember = async (req, res) => {

  const { id: teamId } = req.params;
  const { userId, role } = req.body;

  if (!isUUID(teamId) || !isUUID(userId)) {

    req.session.message = {
      type: 'error',
      text: '❌ Ungültige ID'
    };

    return res.redirect('/admin/teams');

  }

  if (!['member', 'lead'].includes(role)) {

    req.session.message = {
      type: 'error',
      text: '❌ Ungültige Rolle'
    };

    return res.redirect('/admin/teams');

  }

  try {

    await Team.addMember(
      req.pgClient,
      teamId,
      userId,
      role
    );

    await audit(
      req.session.tenantUser,
      req.session.tenantUser.tenant_id,
      req.session.tenantUser.tenant_slug,
      'TEAM_MEMBER_ADDED',
      `Mitglied ${userId} zu Team ${teamId} hinzugefügt`,
      {
        event_type: EventType.CREATE,
        entity: 'team_member',
        entity_id: userId,
        metadata: { teamId, role },
        ip: req.ip
      },
      req.originalUrl,
      'Teams'
    );


    req.session.message = {
      type: 'success',
      text: '✅ Mitglied gespeichert'
    };

  } catch (err) {

    console.error(
      '❌ Fehler addOrUpdateMember:',
      err
    );

    req.session.message = {
      type: 'error',
      text: '❌ Fehler beim Speichern'
    };

  }

  return res.redirect('/admin/teams');

};


// ======================================================
// ❌ MITGLIED ENTFERNEN
// ======================================================

exports.removeMember = async (req, res) => {

  const { id: teamId } = req.params;
  const { userId } = req.body;

  if (!isUUID(teamId) || !isUUID(userId)) {

    req.session.message = {
      type: 'error',
      text: '❌ Ungültige ID'
    };

    return res.redirect('/admin/teams');

  }

  try {

    await Team.removeMember(
      req.pgClient,
      teamId,
      userId
    );

    await audit(
      req.session.tenantUser,
      req.session.tenantUser.tenant_id,
      req.session.tenantUser.tenant_slug,
      'TEAM_MEMBER_REMOVED',
      `Mitglied ${userId} aus Team ${teamId} entfernt`,
      {
        event_type: EventType.DELETE,
        entity: 'team_member',
        entity_id: userId,
        metadata: { teamId },
        ip: req.ip
      },
      req.originalUrl,
      'Teams'
    );

    req.session.message = {
      type: 'success',
      text: '🗑️ Mitglied entfernt'
    };

  } catch (err) {

    console.error(
      '❌ Fehler removeMember:',
      err
    );

    req.session.message = {
      type: 'error',
      text: '❌ Fehler beim Entfernen'
    };

  }

  return res.redirect('/admin/teams');

};