// src/config/kpiThresholds.js

module.exports = {
    riskIndex: {
      green: 1.5,
      yellow: 2.5
    },
    overdueRate: {
      green: 5,
      yellow: 15
    },
    avgResolutionDays: {
      green: 7,
      yellow: 21
    },
    repeatRate: {
      green: 10,
      yellow: 25
    },
    negativeTrend: {
      green: 0,
      yellow: 5
    }
  };