'use strict';

const activityService = require('./activity.service');

exports.getActivity = async (req, res) => {
  try {
    const pgClient = req.pgClient;
    const tenantId = req.session.tenantUser.tenant_id;

    const activity = await activityService.getRecentActivity(
      pgClient,
      tenantId
    );

    res.json(activity);
  } catch (err) {
    console.error('Activity Error:', err);
    res.status(500).json({ error: 'Activity failed' });
  }
};
