// 📄 src/modules/tasks/models/ticket/index.js

const ticketCreate = require('./ticket.create.model');
const ticketUpdate = require('./ticket.update.model');
const ticketComment = require('./ticket.comment.model');
const ticketHistory = require('./ticket.history.model');
const ticketTeam = require('./ticket.team.model');

module.exports = {
  // Create
  create: ticketCreate.create,

  // Status / Update
  updateStatus: ticketUpdate.updateStatus,
  setArchived: ticketUpdate.setArchived,
  assignToTeam: ticketUpdate.assignToTeam,
  assignToUser: ticketUpdate.assignToUser,
  takeTicket: ticketUpdate.takeTicket,

  // Comments
  addComment: ticketComment.addComment,

  // History
  logHistory: ticketHistory.logHistory,
  getTaskHistory: ticketHistory.getTaskHistory,

  // Team
  isUserInTeam: ticketTeam.isUserInTeam,
  isTeamLead: ticketTeam.isTeamLead
};
