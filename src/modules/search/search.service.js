'use strict';

const ticketsModel = require('@tasks-models/tickets.model');
const checklistModels = require('@qualitaetsradar-models');

async function searchAll({ pgClient, tenantId, query }) {
  const results = [];

  const [tickets, sessions] = await Promise.all([
    ticketsModel.search
      ? ticketsModel.search(pgClient, tenantId, query)
      : [],
    checklistModels.management.sessions.search
      ? checklistModels.management.sessions.search(pgClient, tenantId, query)
      : []
  ]);

  // 🔹 Tickets
  (tickets || []).forEach(t => {
    results.push({
      type: 'ticket',
      title: t.title,
      url: `/tasks/${t.uuid}`,
      meta: `Status: ${t.status || ''}`
    });
  });

  // 🔹 Begehungen
  (sessions || []).forEach(s => {
    results.push({
      type: 'session',
      title: s.kategorie_titel,
      url: `/qualitaetsradar/session/${s.uuid}`,
      meta: 'Kategorie'
    });
  });

  return results;
}

module.exports = {
  searchAll
};
