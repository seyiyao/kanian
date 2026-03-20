'use strict';

const activityService = require('@activity/activity.service');

module.exports = async function getActivity(
  pgClient,
  tenantId,
  user
) {
  return activityService.getRecentActivity(
    pgClient,
    tenantId
  );
};
