'use strict';

const begehungenModels = require('@qualitaetsradar-models');

module.exports = async function getGovernanceSummary(
  pgClient,
  tenantId,
  user
) {
  const b = user.begehungen;

  if (!b || b.role === 'none') {
    return {
      running: 0,
      completed: 0,
      cancelled: 0
    };
  }

  const result =
    await begehungenModels.management.sessions.getSessionStats(
      pgClient,
      tenantId
    );

  return result || {
    running: 0,
    completed: 0,
    cancelled: 0
  };
};
