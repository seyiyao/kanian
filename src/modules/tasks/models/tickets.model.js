// 📄 src/modules/tasks/models/tickets.model.js

const read = require('./read');
const ticket = require('./ticket');

module.exports = {
  // READ (Queries)
  read,

  // WRITE (Commands)
  ticket,

  // 🔒 OPTIONALE KURZGRIFFE (nur wenn Services sie nutzen!)
  logHistory: ticket.logHistory,
  addComment: ticket.addComment,
  isUserInTeam: ticket.isUserInTeam,
  isTeamLead: ticket.isTeamLead
};
