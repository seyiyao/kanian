// kpi.export.util.js

function n(v, fallback = 0) {
    const num = Number(v);
    return Number.isFinite(num) ? num : fallback;
  }
  
  function clampText(text, max = 120) {
    if (!text) return '';
    const s = String(text).trim();
    return s.length > max ? s.slice(0, max - 1) + '…' : s;
  }
  
  function deriveKpis({ massnahmenStats = [], executiveKpis = null }) {
    const openFromStats = massnahmenStats.reduce(
      (sum, r) => sum + n(r.offene_massnahmen, 0),
      0
    );
  
    const overdueFromStats = massnahmenStats.reduce(
      (sum, r) => sum + Math.max(0, n(r.overdue, 0)),
      0
    );
  
    return {
      openFromStats,
      overdueFromStats,
      overdueRate: executiveKpis ? n(executiveKpis.overdueRate, null) : null,
      avgResolutionDays: executiveKpis ? n(executiveKpis.avgResolutionDays, null) : null,
      negativeTrend: executiveKpis ? n(executiveKpis.negativeTrend, null) : null,
      repeatRate: executiveKpis ? n(executiveKpis.repeatRate, null) : null,
      riskIndex: executiveKpis?.riskIndex ?? null
    };
  }
  
  module.exports = {
    n,
    clampText,
    deriveKpis
  };