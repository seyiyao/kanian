const { isUUID } = require('@utils/type.utils');
const Team = require('@tenant/models/team.model');
const Role = require('@tenant/models/role.model');
const audit = require('@utils/audit/audit.helper');
const { EventType } = require('@shared/logging/event-types');


// ======================================================
// 📋 TEAM LISTE
// ======================================================

exports.teamList = async (req, res) => {

  try {

    const tenantId =
      req.session.tenantUser.tenant_id;

    const teamsResult =
      await req.pgClient.query(
        `
        SELECT
          t.id,
          t.name,
          t.description,

          COALESCE(
            array_agg(DISTINCT r.name)
            FILTER (WHERE r.name IS NOT NULL),
            '{}'
          ) AS roles,

          COUNT(DISTINCT ut.user_id)
            AS member_count,

          MAX(
            CASE
              WHEN ut.role = 'lead'
              THEN u.name
              ELSE NULL
            END
          ) AS lead,

          (
            SELECT COUNT(*)
            FROM tickets ti
            WHERE ti.assignee_team_id = t.id
          ) AS ticket_count

        FROM teams t

        LEFT JOIN team_roles tr
          ON tr.team_id = t.id

        LEFT JOIN roles r
          ON r.id = tr.role_id

        LEFT JOIN user_teams ut
          ON ut.team_id = t.id

        LEFT JOIN users u
          ON u.id = ut.user_id

        WHERE
          t.tenant_id = $1
          AND t.deleted_at IS NULL

        GROUP BY
          t.id,
          t.description

        ORDER BY
          t.name
        `,
        [tenantId]
      );

    const teams =
      teamsResult.rows;


      const roles =
      await Role.getPositions(
        req.pgClient,
        tenantId
      );


    await audit(
      req.session.tenantUser,
      tenantId,
      req.session.tenantUser.tenant_slug,
      'TEAM_LIST_VIEW',
      'Teamliste geladen',
      {
        event_type: EventType.VIEW,
        entity: 'team',
        metadata: { teamCount: teams.length },
        ip: req.ip
      },
      req.originalUrl,
      'Teams'
    );


    res.render(
      'admin-teams',
      {
        layout: 'admin-layout',
        user: req.session.tenantUser,
        teams,
        roles,
        csrfToken: req.csrfToken(),
        message: req.session.message || null
      }
    );

    delete req.session.message;

  }
  catch (err) {

    console.error(
      '❌ Fehler bei Teamliste:',
      err
    );

    res
      .status(500)
      .send('Fehler beim Laden der Teams.');

  }

};



// ======================================================
// ➕ TEAM ERSTELLEN
// ======================================================

exports.createTeam = async (req, res) => {

  const {
    name,
    description,
    roleIds
  } = req.body;

  const tenantId =
    req.session.tenantUser.tenant_id;


  if (!name?.trim()) {

    req.session.message = {
      type: 'error',
      text: '❌ Teamname darf nicht leer sein.'
    };

    return req.session.save(
      () => res.redirect('/admin/teams')
    );

  }


  try {

    const teamId =
      await Team.create(
        req.pgClient,
        name.trim(),
        description,
        tenantId
      );


    if (roleIds) {

      const ids =
        Array.isArray(roleIds)
          ? roleIds
          : [roleIds];

      await Team.assignRolesToTeam(
        req.pgClient,
        teamId,
        ids
      );

    }


    await audit(
      req.session.tenantUser,
      tenantId,
      req.session.tenantUser.tenant_slug,
      'TEAM_CREATED',
      `Team ${name} erstellt`,
      {
        event_type: EventType.CREATE,
        entity: 'team',
        entity_id: teamId,
        metadata: { roles: roleIds },
        ip: req.ip
      },
      req.originalUrl,
      'Teams'
    );


    req.session.message = {
      type: 'success',
      text: `✅ Team "${name}" wurde angelegt.`
    };

  }
  catch (err) {

    console.error(
      '❌ Fehler beim Erstellen des Teams:',
      err
    );

    req.session.message = {
      type: 'error',
      text: '❌ Fehler beim Anlegen des Teams.'
    };

  }


  req.session.save(
    () => res.redirect('/admin/teams')
  );

};



// ======================================================
// ❌ TEAM LÖSCHEN (SOFT DELETE)
// ======================================================

exports.deleteTeam = async (req, res) => {

  const { id } = req.params;

  if (!isUUID(id)) {

    req.session.message = {
      type: 'error',
      text: '❌ Ungültige Team-ID.'
    };

    return req.session.save(
      () => res.redirect('/admin/teams')
    );

  }


  try {

    const tenantId =
      req.session.tenantUser.tenant_id;


    // ----------------------------------
    // Guard: Tickets vorhanden?
    // ----------------------------------

    const ticketCheck =
      await req.pgClient.query(
        `
        SELECT 1
        FROM tickets
        WHERE assignee_team_id = $1
        LIMIT 1
        `,
        [id]
      );


    if (ticketCheck.rowCount > 0) {

      req.session.message = {
        type: 'error',
        text: '❌ Team besitzt noch Tickets und kann nicht gelöscht werden.'
      };

      return req.session.save(
        () => res.redirect('/admin/teams')
      );

    }


    // ----------------------------------
    // Soft Delete
    // ----------------------------------

    await req.pgClient.query(
      `
      UPDATE teams
      SET deleted_at = NOW()
      WHERE id = $1
      AND tenant_id = $2
      `,
      [id, tenantId]
    );


    await audit(
      req.session.tenantUser,
      tenantId,
      req.session.tenantUser.tenant_slug,
      'TEAM_DELETED',
      `Team ${id} gelöscht`,
      {
        event_type: EventType.DELETE,
        entity: 'team',
        entity_id: id,
        metadata: { teamId: id },
        ip: req.ip
      },
      req.originalUrl,
      'Teams'
    );


    req.session.message = {
      type: 'success',
      text: '✅ Team gelöscht.'
    };

  }
  catch (err) {

    console.error(
      '❌ Fehler beim Löschen des Teams:',
      err
    );

    req.session.message = {
      type: 'error',
      text: '❌ Fehler beim Löschen des Teams.'
    };

  }


  req.session.save(
    () => res.redirect('/admin/teams')
  );

};



// ======================================================
// 📦 CREATE DRAWER
// ======================================================

exports.teamCreateDrawer = async (req, res) => {

  try {

    const tenantId =
      req.session.tenantUser.tenant_id;


      const roles =
      await Role.getPositions(
        req.pgClient,
        tenantId
      );


    res.render(
      'partials/team-create-drawer',
      {
        layout: false,
        roles,
        csrfToken: req.csrfToken()
      }
    );

  }
  catch (err) {

    console.error(
      '❌ Team Create Drawer Fehler:',
      err
    );

    res
      .status(500)
      .send('Fehler beim Laden des Create Drawers');

  }

};