const notificationService = require('@tenant/services/notification.service');
const { audit } = require('@utils/audit/audit.helper');
const { can } = require('@utils/rbac/permissions.tasks');
const model = require('../../models/tickets.model');
const { EventType } = require('@shared/logging/event-types');
const ACTIONS = require('@utils/audit/audit.actions');
/**
 * 🧩 Ticket einem User zuweisen
 */
exports.assignToUser = async ({
  pgClient,
  tenant_id,
  tenantSlug,
  actor,
  ticketId,
  newUserId,
  comment,
  originalUrl
}) => {
  if (!actor?.id) throw new Error('Nicht eingeloggt.');

  const actorId = actor.id;

  const ticket = await model.getById(pgClient, ticketId, tenant_id);
  if (!ticket) throw new Error('Ticket nicht gefunden.');
// 🔒 Finale Tickets dürfen nicht verändert werden
if (['verified', 'archived'].includes(ticket.status)) {
  throw new Error('Finale Tickets können nicht neu zugewiesen werden.');
}
  const isTeamLead = ticket.assignee_team_id
    ? await model.isTeamLead(pgClient, ticket.assignee_team_id, actorId)
    : false;

  if (!can(actor, 'ticket.assign', { isTeamLead })) {
    throw new Error('Keine Berechtigung für Zuweisung.');
  }

  const oldAssignee = ticket.assignee_id;

  // 🔒 Inaktive Benutzer blockieren
const { rows: userRows } = await pgClient.query(
  `
  SELECT active
  FROM users
  WHERE id = $1
    AND tenant_id = $2
  `,
  [newUserId, tenant_id]
);

if (!userRows.length || userRows[0].active !== true) {
  throw new Error('Zuweisung an inaktiven Benutzer nicht erlaubt.');
}
// 🔒 Cross-Team-Zuweisung verhindern
if (ticket.assignee_team_id) {
  const isMember = await model.isUserInTeam(
    pgClient,
    ticket.assignee_team_id,
    newUserId
  );

  if (!isMember) {
    throw new Error('User gehört nicht zum zugewiesenen Team.');
  }
}
  await pgClient.query('BEGIN');

  try {
    if (oldAssignee && oldAssignee !== newUserId) {
      if (!comment?.trim()) {
        throw new Error('Kommentar ist Pflicht bei Neuzuweisung.');
      }

      await model.addComment(pgClient, {
        tenant_id,
        ticket_id: ticketId,
        user_id: actorId,
        comment: comment.trim(),
        attachments: []
      });
    }

    const result = await model.assignToUser(
      pgClient,
      ticketId,
      tenant_id,
      newUserId,
      oldAssignee
    );
    
    if (!result) {
      throw new Error('Ticket wurde zwischenzeitlich geändert.');
    }

    if (!result?.rows?.[0]) {
      throw new Error('Ticket konnte nicht neu zugewiesen werden.');
    }

    await model.logHistory(pgClient, {
      tenant_id,
      ticket_id: ticketId,
      user_id: actorId,
      field: 'assignee_id',
      old_value: oldAssignee,
      new_value: newUserId
    });

await audit(
  actor,
  tenant_id,
  tenantSlug,
  ACTIONS.TICKET_ASSIGNED.key,
  `Ticket ${ticket.ticket_nr} neu zugewiesen`,
  {
    event_type: EventType.TICKET_ASSIGNED,
    entity: 'ticket',
    metadata: {
      ticket_id: ticketId,
      from: oldAssignee,
      to: newUserId
    }
  },
  originalUrl,
  'Tasks'
);

    await pgClient.query('COMMIT');
    return result.rows[0];

  } catch (err) {
    await pgClient.query('ROLLBACK');
    throw err;
  }
};


/**
 * 👥 Ticket einem Team zuweisen
 */
exports.assignToTeam = async ({
  pgClient,
  tenant_id,
  tenantSlug,
  actor,
  ticketId,
  teamId,
  originalUrl
}) => {
  if (!actor?.id) throw new Error('Nicht eingeloggt.');

  const actorId = actor.id;

  const ticket = await model.getById(pgClient, ticketId, tenant_id);
  if (!ticket) throw new Error('Ticket nicht gefunden.');
// 🔒 Finale Tickets dürfen nicht verändert werden
if (['verified', 'archived'].includes(ticket.status)) {
  throw new Error('Finale Tickets können nicht neu zugewiesen werden.');
}
  const isTeamLead = ticket.assignee_team_id
    ? await model.isTeamLead(pgClient, ticket.assignee_team_id, actorId)
    : false;

  if (!can(actor, 'ticket.assign', { isTeamLead })) {
    throw new Error('Keine Berechtigung für Team-Zuweisung.');
  }

  const oldTeamId = ticket.assignee_team_id;

  await pgClient.query('BEGIN');

  try {
    const updated = await model.assignToTeam(
      pgClient,
      ticketId,
      tenant_id,
      teamId
    );

    if (!updated) {
      throw new Error('Team-Zuweisung fehlgeschlagen.');
    }

    await model.logHistory(pgClient, {
      tenant_id,
      ticket_id: ticketId,
      user_id: actorId,
      field: 'assignee_team_id',
      old_value: oldTeamId,
      new_value: teamId
    });

await audit(
  actor,
  tenant_id,
  tenantSlug,
  ACTIONS.TICKET_ASSIGNED.key,
  `Ticket ${ticket.ticket_nr} Team geändert`,
  {
    event_type: EventType.TICKET_ASSIGNED,
    entity: 'ticket',
    metadata: {
      ticket_id: ticketId,
      from: oldTeamId,
      to: teamId
    }
  },
  originalUrl,
  'Tasks'
);

    await pgClient.query('COMMIT');
    return updated;

  } catch (err) {
    await pgClient.query('ROLLBACK');
    throw err;
  }
};


/**
 * 🙋 Ticket übernehmen (Self-Assign)
 */
exports.takeTicket = async ({
  pgClient,
  tenant_id,
  tenantSlug,
  actor,
  ticketId,
  originalUrl
}) => {
  if (!actor?.id) throw new Error('Nicht eingeloggt.');

  const userId = actor.id;

  const ticket = await model.getById(pgClient, ticketId, tenant_id);
  if (!ticket) throw new Error('Ticket nicht gefunden.');
// 🔒 Finale Tickets dürfen nicht übernommen werden
if (['verified', 'archived'].includes(ticket.status)) {
  throw new Error('Finale Tickets können nicht übernommen werden.');
}
  const isTeamMember = ticket.assignee_team_id
    ? await model.isUserInTeam(pgClient, ticket.assignee_team_id, userId)
    : true;
// 🔒 Nur Team-Mitglieder dürfen übernehmen
if (ticket.assignee_team_id && !isTeamMember) {
  throw new Error('Nur Team-Mitglieder dürfen dieses Ticket übernehmen.');
}
    const isSelfTask = !ticket.assignee_team_id;

    if (!can(actor, 'ticket.take', { isSelfTask })) {
    throw new Error('Keine Berechtigung zum Übernehmen.');
  }

  if (ticket.assignee_id && ticket.assignee_id !== userId) {
    throw new Error('Ticket ist bereits einem anderen Benutzer zugewiesen.');
  }

  const result = await pgClient.query(
    `
    UPDATE tickets
    SET assignee_id = $1
    WHERE id = $2
      AND tenant_id = $3
      AND assignee_id IS NULL
    RETURNING *
    `,
    [userId, ticketId, tenant_id]
  );

  if (result.rowCount === 0) {
    throw new Error('Ticket wurde gerade übernommen.');
  }

  await model.logHistory(pgClient, {
    tenant_id,
    ticket_id: ticketId,
    user_id: userId,
    field: 'assignee_id',
    old_value: ticket.assignee_id,
    new_value: userId
  });

await audit(
  actor,
  tenant_id,
  tenantSlug,
  ACTIONS.TICKET_ASSIGNED.key,
  `Ticket ${ticket.ticket_nr} übernommen`,
  {
    event_type: EventType.TICKET_ASSIGNED,
    entity: 'ticket',
    metadata: {
      ticket_id: ticketId,
      assignee_id: userId
    }
  },
  originalUrl,
  'Tasks'
);

  if (ticket.created_by && ticket.created_by !== userId) {
    await notificationService.createInAppNotification(
      pgClient,
      tenant_id,
      ticket.created_by,
      `🙋 Ticket #${ticket.ticket_nr} wurde übernommen.`,
      `/tasks/${ticketId}`,
      { push: true }
    );
  }

  return result.rows[0];
};

/**
 * ↩ Ticket zurück ins Team geben
 * Setzt assignee_id = NULL
 */
exports.returnToTeam = async ({
  pgClient,
  tenant_id,
  tenantSlug,
  actor,
  ticketId,
  originalUrl
}) => {

  if (!actor?.id) throw new Error('Nicht eingeloggt.');

  const actorId = actor.id;

  const ticket = await model.getById(pgClient, ticketId, tenant_id);
  if (!ticket) throw new Error('Ticket nicht gefunden.');
// 🔒 Finale Tickets dürfen nicht verändert werden
if (['verified', 'archived'].includes(ticket.status)) {
  throw new Error('Finale Tickets können nicht verändert werden.');
}

  if (!ticket.assignee_team_id) {
    throw new Error('Ticket ist keinem Team zugewiesen.');
  }

  if (!ticket.assignee_id) {
    throw new Error('Ticket ist bereits im Team-Pool.');
  }

  const isTeamLead = await model.isTeamLead(
    pgClient,
    ticket.assignee_team_id,
    actorId
  );

  if (!can(actor, 'ticket.assign', { isTeamLead })) {
    throw new Error('Keine Berechtigung.');
  }

  await pgClient.query('BEGIN');

  try {

    const { rowCount } = await pgClient.query(
      `
      UPDATE tickets
      SET assignee_id = NULL,
          updated_at = NOW()
      WHERE id = $1
        AND tenant_id = $2
        AND assignee_id = $3
      `,
      [ticketId, tenant_id, ticket.assignee_id]
    );

    if (!rowCount) {
      throw new Error('Rückgabe fehlgeschlagen.');
    }

    await model.logHistory(pgClient, {
      tenant_id,
      ticket_id: ticketId,
      user_id: actorId,
      field: 'assignee_id',
      old_value: ticket.assignee_id,
      new_value: null
    });

await audit(
  actor,
  tenant_id,
  tenantSlug,
  ACTIONS.TICKET_RETURNED_TO_TEAM.key,
  `Ticket ${ticket.ticket_nr} ins Team zurückgegeben`,
  {
    event_type: EventType.TICKET_RETURNED_TO_TEAM,
    entity: 'ticket',
    metadata: {
      ticket_id: ticketId
    }
  },
  originalUrl,
  'Tasks'
);

    await pgClient.query('COMMIT');

    return true;

  } catch (err) {
    await pgClient.query('ROLLBACK');
    throw err;
  }
};