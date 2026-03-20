'use strict';

const getTaskSummary = require('./getTaskSummary');
const getMassnahmenSummary = require('./getMassnahmenSummary');
const getGovernanceSummary = require('./getGovernanceSummary');
const getRiskIndicators = require('./getRiskIndicators');
const getActivityStream = require('./getActivityStream');
const getTrends = require('./getTrends');

const getLinkageQuote = require('./getLinkageQuote');
const getSlaWarnings = require('./getSlaWarnings');
const getTrendComparison = require('./getTrendComparison');

const kpiService = require('@qualitaetsradar-services/kpi.aggregate.service');
const interpretationService =
  require('@qualitaetsradar-services/kpi.interpretation.service');

  const {
    getTaskScope,
    getGovernanceScope
  } = require('@utils/scope/access.scope.util');
const cache = require('@utils/cache.util');

const CACHE_TTL = 60;

/* =====================================================
   MAIN AGGREGATOR
===================================================== */

module.exports = async function getDashboardData(
  pgClient,
  tenantId,
  user
) {

  const taskScope = getTaskScope(user);
  const governanceScope = getGovernanceScope(user);

  const cacheKey =
    `dashboard:${tenantId}:${user.id}:${taskScope.type}:${governanceScope.type}`;

  const cached = await cache.get(cacheKey);
  if (cached) return cached;

  /* =====================================================
     EXECUTIVE KPIs
  ===================================================== */

  let executiveKpis = null;
  let executiveInterpretation = null;

  if (governanceScope.type === 'tenant') {

    executiveKpis = await kpiService.getExecutiveKpis(
      pgClient,
      tenantId
    );

    if (executiveKpis) {
      executiveInterpretation =
        interpretationService.interpretExecutiveKpis(
          executiveKpis
        );
    }
  }

  /* =====================================================
     PARALLELE AGGREGATION
  ===================================================== */

  const [
    tasks,
    governanceMassnahmen,
    governanceSessions,
    activity,
    trends,
    linkage,
    sla,
    comparison
  ] = await Promise.all([
    getTaskSummary(pgClient, tenantId, user, taskScope),
    getMassnahmenSummary(pgClient, tenantId, user),
    getGovernanceSummary(pgClient, tenantId, user),
    getActivityStream(pgClient, tenantId, governanceScope),
    getTrends(pgClient, tenantId, governanceScope),
    getLinkageQuote(pgClient, tenantId, governanceScope),
    getSlaWarnings(pgClient, tenantId, governanceScope),
    getTrendComparison(pgClient, tenantId, governanceScope)
  ]);

  const baseRisks = getRiskIndicators(
    tasks,
    governanceMassnahmen,
    executiveKpis
  );

  let payload = {
    tasks,
    governance: {
      massnahmen: governanceMassnahmen,
      sessions: governanceSessions,
      linkage
    },
    risks: {
      ...baseRisks,
      ...sla
    },
    executiveKpis,
    executiveInterpretation,
    activity,
    trends,
    comparison
  };

  /* =====================================================
     OWN REDUCTION (nur Tasks, nicht Maßnahmen!)
  ===================================================== */

  if (taskScope.type === 'own') {

    payload = {
      tasks,
      governance: {
        massnahmen: governanceMassnahmen
      },
      risks: {
        overdueTickets: baseRisks?.overdueTickets || 0,
        overdueMassnahmen: baseRisks?.overdueMassnahmen || 0
      },
      executiveKpis: null,
      executiveInterpretation: null,
      activity,
      trends: null,
      comparison: null
    };
  }

  await cache.set(cacheKey, payload, CACHE_TTL);

  return payload;
};