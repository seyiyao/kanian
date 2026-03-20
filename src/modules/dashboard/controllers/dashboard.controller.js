'use strict';

const audit = require('@utils/audit/audit.helper');
const { EventType } = require('@shared/logging/event-types');
const AUDIT = require('@utils/audit/audit.actions');

const aggregateService =
  require('../services/dashboard.aggregate.service');

const linkFactory = require('@tenant/navigation/linkFactory');
const { can } = require('@utils/rbac/permissions.tasks');

exports.dashboardMain = async (req, res) => {

  try {

    const user = req.session?.tenantUser;

    /* -----------------------------------------------------
       Defensive Safety (keine Logikänderung)
    ----------------------------------------------------- */

    if (!user) {
      return res.redirect('/auth/login');
    }

    /* -----------------------------------------------------
       Admin strikt isolieren
    ----------------------------------------------------- */

    if (
      user.system_role === 'admin' ||

      user.targetRole === 'admin'
    ) {
      return res.redirect('/admin');
    }

    const pgClient = req.pgClient;
    const tenantId = user.tenant_id;

    /* -----------------------------------------------------
       Dashboard Aggregation
    ----------------------------------------------------- */

    const {
      tasks,
      governance,
      risks,
      executiveKpis,
      executiveInterpretation,
      activity,
      trends,
      comparison
    } = await aggregateService.getDashboardData(
      pgClient,
      tenantId,
      user
    );

    /* -----------------------------------------------------
       Audit (View)
    ----------------------------------------------------- */

    await audit(
      user,
      tenantId,
      user.tenant_slug,
      AUDIT.DASHBOARD_OPEN,
      'Dashboard Aggregation geöffnet',
      {
        event_type: EventType.VIEW,
        ip: req.ip,
        entity: 'dashboard'
      },
      req.originalUrl,
      'Dashboard'
    );

    /* -----------------------------------------------------
       Link Guard
    ----------------------------------------------------- */

    const guardedLinks = {

      tasks: {

        list: linkFactory.tasks.list,

        archive: can(user, 'view_archive')
          ? linkFactory.tasks.archive
          : null

      },

      begehungen: linkFactory.begehungen

    };

    /* -----------------------------------------------------
       Render
    ----------------------------------------------------- */

    return res.render('dashboard', {

      layout: 'layout',
      title: 'Qualitätscockpit – Kanian',

      user,

      tasks,
      governance,
      risks,
      executiveKpis,
      executiveInterpretation,
      activity,
      trends,
      comparison,

      links: guardedLinks,

      csrfToken: req.csrfToken()

    });

  } catch (err) {

    console.error('❌ Dashboard Error:', err);

    if (res.headersSent) return;

    return res.status(500).render('error', {

      layout: 'layout',
      title: 'Serverfehler',

      errorCode: 500,
      errorTitle: 'Fehler',
      errorMessage: 'Fehler bei der Dashboard-Aggregation.'

    });

  }

};