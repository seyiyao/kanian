// src/utils/kpiColor.util.js

const thresholds = require('../config/kpiThresholds');

function getKpiColor(name, value) {
  const config = thresholds[name];
  if (!config || typeof value !== 'number') return 'secondary';

  switch (name) {

    // 🔴 Risk Index – höher = schlechter
    case 'riskIndex':
    case 'overdueRate':
    case 'avgResolutionDays':
    case 'repeatRate':
      if (value <= config.green) return 'success';
      if (value <= config.yellow) return 'warning';
      return 'danger';

    // 🔵 Negativtrend – positiv = schlechter, negativ = gut
    case 'negativeTrend':
      if (value <= config.green) return 'success';
      if (value <= config.yellow) return 'warning';
      return 'danger';

    default:
      return 'secondary';
  }
}

module.exports = {
  getKpiColor
};