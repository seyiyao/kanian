'use strict';

const {
  getCoreDashboardData
} = require('../services/core.dashboard.service');


async function dashboard(req, res, next) {

  try {

    const db =
      req.coreDb ||
      req.db ||
      req.app.locals.db;


    const data =
      await getCoreDashboardData(db);


    res.render(
      'core/dashboard/views/core-admin-home',
      {
        layout: 'core-layout',
        title: 'Platform Cockpit',

        coreUser: req.session.coreUser,

        metrics: data.metrics
      }
    );

  } catch (err) {

    console.error('[Core Dashboard Error]', err);

    next(err);

  }

}

module.exports = {
  dashboard
};