'use strict';

const ticketsModel = require('@tasks-models/tickets.model');
const checklistModels = require('@qualitaetsradar-models');

async function getRecentActivity(pgClient, tenantId) {

  const [tickets, sessions] = await Promise.all([
    ticketsModel.read.ticketDashboardRead.getRecentChanges
      ? ticketsModel.read.ticketDashboardRead.getRecentChanges(pgClient, tenantId)
      : [],
    checklistModels.management.sessions.getRecentSessions
      ? checklistModels.management.sessions.getRecentSessions(pgClient, tenantId)
      : []
  ]);

  const ticketEvents = (tickets || []).map(t => ({
    type: 'ticket',
    id: t.id, // 🔥 WICHTIG
    label: `Ticket geändert: ${t.title}`,
    date: t.updated_at
  }));

  const sessionEvents = (sessions || []).map(s => ({
    type: 'session',
    id: s.uuid,
    label: s.kategorie_titel || 'Begehung',
    date: s.created_at
  }));
  

  return [...ticketEvents, ...sessionEvents];
}

module.exports = {
  getRecentActivity
};
