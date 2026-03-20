// 📄 src/modules/tasks/models/read/index.js

// 📋 Listen & Übersichten
const ticketListRead = require('./ticket.list.read.model');

// 🔎 Suche & Filter
const ticketSearchRead = require('./ticket.search.read.model');

// 🎫 Ticket-Detail
const ticketDetailRead = require('./ticket.detail.read.model');

// 📊 Dashboard / KPIs
const ticketDashboardRead = require('./ticket.dashboard.read.model');

// 📤 Exporte
const ticketByIdRead = require('./ticket.byId.read.model');

module.exports = {
  // Listen
  ticketListRead,

  // Suche
  ticketSearchRead,

  // Detail
  ticketDetailRead,

  // Dashboard
  ticketDashboardRead,

  // Export
  ticketByIdRead
};
