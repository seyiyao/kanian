'use strict';

const {
  getOverdueTickets,
  getInactiveTickets,
  getEscalationOverview,
  getUnassignedTickets
} = require('../../services/ticket/ticket.governance.monitor.service');

exports.overview = async (req, res, next) => {
  try {
    const tenant_id = req.session?.user?.mandant_id || req.mandant_id;
    const client = req.db;

    const summary = await getEscalationOverview(client, tenant_id);
    const overdue = await getOverdueTickets(client, tenant_id);
    const inactive = await getInactiveTickets(client, tenant_id);
    const unassigned = await getUnassignedTickets(client, tenant_id);

    res.render('tasks/governance/monitor', {
      summary,
      overdue,
      inactive,
      unassigned
    });

  } catch (err) {
    next(err);
  }
};