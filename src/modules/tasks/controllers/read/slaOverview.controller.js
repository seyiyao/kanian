'use strict';

const {
  getSlaOverview,
  getReactionTimes,
  getCycleTimes,
  getLiveSlaViolations
} = require('../../services/ticket/ticket.sla.read.service');

exports.overview = async (req, res, next) => {
  try {
    const tenant_id = req.session?.user?.mandant_id || req.mandant_id;
    const client = req.db; // oder pgClient je nach Architektur

    const overview = await getSlaOverview(client, tenant_id);
    const liveViolations = await getLiveSlaViolations(client, tenant_id);

    res.render('tasks/sla/overview', {
      overview,
      liveViolations
    });

  } catch (err) {
    next(err);
  }
};


exports.details = async (req, res, next) => {
  try {
    const tenant_id = req.session?.user?.mandant_id || req.mandant_id;
    const client = req.db;

    const reactions = await getReactionTimes(client, tenant_id);
    const cycles = await getCycleTimes(client, tenant_id);

    res.render('tasks/sla/details', {
      reactions,
      cycles
    });

  } catch (err) {
    next(err);
  }
};