'use strict';

/**
 * Admin KPI Service
 *
 * Berechnet Governance KPIs
 * für das Admin Cockpit.
 *
 * Wichtig:
 * Keine Business KPIs!
 */

function buildAdminKpis(data) {

  const users =
    data?.users || [];

  const roles =
    data?.roles || [];

  const teams =
    data?.teams || [];

  const recentAuditEvents =
    data?.recentAuditEvents || [];


  return {

    userCount: users.length,

    roleCount: roles.length,

    teamCount: teams.length,

    recentAuditEvents

  };

}

module.exports = {
  buildAdminKpis
};