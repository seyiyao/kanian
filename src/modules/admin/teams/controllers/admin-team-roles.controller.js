const Team = require('@tenant/models/team.model');
const Role = require('@tenant/models/role.model');
const { isUUID } = require('@utils/type.utils');
const { logAudit } = require('@infrastructure/audit/audit-client');


// ======================================================
// 📦 ROLES DRAWER LADEN
// ======================================================

exports.editTeamRoles = async (req, res) => {

  const { id } = req.params;

  if (!isUUID(id)) {

    return res
      .status(400)
      .send('Ungültige Team-ID');

  }

  try {

    const tenantId =
      req.session?.tenantUser?.tenant_id;

      const allRoles =
      await Role.getPositions(
        req.pgClient,
        tenantId
      );

    const assignedRoles =
      await Team.getRolesForTeam(
        req.pgClient,
        id
      );


    await logAudit({

      user: req.session.tenantUser,
      tenantSlug: req.session?.tenantUser?.tenant_slug || null,
      action: '👁 Team Rollen Drawer geöffnet',
      module: 'Teams',
      ip: req.ip,
      url: req.originalUrl,
      metadata: {
        teamId: id,
        roleCount: allRoles.length
      }

    });


    res.render(
      'partials/team-roles-drawer',
      {
        layout: false,
        teamId: id,
        roles: allRoles.map(r => ({
          ...r,
          assigned:
            assignedRoles
              .some(ar => ar.id === r.id)
        })),
        csrfToken: req.csrfToken()
      }
    );

  }
  catch (err) {

    console.error(
      '❌ Fehler bei editTeamRoles:',
      err
    );

    res
      .status(500)
      .send('Team Rollen konnten nicht geladen werden.');

  }

};



// ======================================================
// 💾 TEAM ROLLEN SPEICHERN
// ======================================================

exports.saveTeamRoles = async (req, res) => {

  const { id } = req.params;

  if (!isUUID(id)) {

    req.session.message = {
      type: 'error',
      text: '❌ Ungültige Team-ID.'
    };

    return req.session.save(() =>
      res.redirect('/admin/teams')
    );

  }


  const roleIds =
    Array.isArray(req.body.roleIds)
      ? req.body.roleIds
      : [req.body.roleIds].filter(Boolean);


  try {

    await Team.assignRolesToTeam(
      req.pgClient,
      id,
      roleIds
    );


    await Team.applyRolesToAllMembers(
      req.pgClient,
      id
    );


    await logAudit({

      user: req.session.tenantUser,
      tenantSlug: req.session?.tenantUser?.tenant_slug || null,
      action: '✏️ Team Rollen gespeichert',
      module: 'Teams',
      ip: req.ip,
      url: req.originalUrl,
      metadata: {
        teamId: id,
        roles: roleIds
      }

    });


    req.session.message = {
      type: 'success',
      text: '✅ Rollen gespeichert'
    };

  }
  catch (err) {

    console.error(
      '❌ Fehler beim Speichern der Team-Rollen:',
      err
    );

    req.session.message = {
      type: 'error',
      text: '❌ Fehler beim Speichern'
    };

  }

  res.redirect('/admin/teams');

};