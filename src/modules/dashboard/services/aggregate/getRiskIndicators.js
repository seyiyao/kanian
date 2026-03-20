'use strict';

/**
 * RiskIndicators
 * -----------------
 * Ableitung des operativen Risikos.
 * KEIN DB-Zugriff.
 * Risk-Level wird primär über Executive Risk Index gesteuert.
 */

module.exports = function getRiskIndicators(
  taskSummary,
  massnahmenSummary,
  executiveKpis
) {

  const overdueTickets = taskSummary?.overdue || 0;
  const overdueMassnahmen = massnahmenSummary?.overdue || 0;

  // Fallback-Level falls kein Executive KPI vorhanden
  let level = 'stable';

  const riskIndex = executiveKpis?.riskIndex;

  if (typeof riskIndex === 'number') {
    if (riskIndex > 2.5) {
      level = 'critical';
    } else if (riskIndex > 1.5) {
      level = 'warning';
    } else {
      level = 'stable';
    }
  } else {
    // Fallback nur für operative Sicht
    const totalCritical = overdueTickets + overdueMassnahmen;

    if (totalCritical > 10) {
      level = 'critical';
    } else if (totalCritical > 0) {
      level = 'warning';
    }
  }

  return {
    overdueTickets,
    overdueMassnahmen,
    level
  };

};