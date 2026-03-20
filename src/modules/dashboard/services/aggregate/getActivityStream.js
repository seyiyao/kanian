'use strict';

const activityService = require('@activity/activity.service');
const linkFactory = require('@tenant/navigation/linkFactory');

module.exports = async function getActivityStream(
  pgClient,
  tenantId
) {
  const activity =
    await activityService.getRecentActivity(
      pgClient,
      tenantId
    );

  const enriched = (activity || []).map(a => {

    let url = null;

    // 🔹 Ticket → Detail-Link
    if (a.type === 'ticket' && a.id) {
      url = linkFactory.tasks.detail(a.id);
    }

    // 🔹 Session → Session-Link
    if (a.type === 'session' && a.id) {
      url = linkFactory.begehungen.session(a.id);
    }

    return {
      ...a,
      url
    };
  });

  return enriched
    .filter(e => e.date)
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 20);
};
