// 📁 src/core/automation/notify/index.js
const { notifySlack, getTenantSetting } = require('./slack');
const { sendTeamsMessage } = require('./teams');
const { sendPushToUser } = require('./push');

module.exports = {
  notifySlack,
  getTenantSetting,
  sendTeamsMessage,
  sendPushToUser,
};
