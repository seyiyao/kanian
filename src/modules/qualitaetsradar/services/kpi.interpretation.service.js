'use strict';

/**
 * Executive KPI Interpretation + Eskalationslogik
 * Rein berechnend.
 * Keine DB-Zugriffe.
 */

function interpretExecutiveKpis(kpis) {

  if (!kpis) return null;

  const {
    riskIndex = 0,
    overdueRate = 0,
    negativeTrend = 0,
    repeatRate = 0
  } = kpis;

  let level = 'stable';
  let headline = 'Stabile Qualitätslage';
  let recommendation = 'Kein unmittelbarer Handlungsbedarf.';

  if (riskIndex > 2.5 || overdueRate > 15) {
    level = 'critical';
    headline = 'Kritische Qualitätslage';
    recommendation =
      'Sofortige Priorisierung überfälliger Vorgänge empfohlen.';
  }
  else if (riskIndex > 1.5 || overdueRate > 5) {
    level = 'warning';
    headline = 'Erhöhte Qualitätslage';
    recommendation =
      'Überwachung und gezielte Maßnahmensteuerung empfohlen.';
  }

  let trendStatement = 'Qualitätsentwicklung stabil.';

  if (negativeTrend > 5) {
    trendStatement =
      'Verschlechterung der Prüfergebnisse im Vergleich zum Vorzeitraum.';
  }
  else if (negativeTrend < 0) {
    trendStatement =
      'Positive Qualitätsentwicklung gegenüber dem Vorzeitraum.';
  }

  let sustainabilityNote = null;

  if (repeatRate >= 30) {
    sustainabilityNote =
      'Hoher Anteil wiederkehrender Themen – Wirksamkeit prüfen.';
  }

  return {
    level,
    headline,
    recommendation,
    trendStatement,
    sustainabilityNote
  };
}


/* =====================================================
   🟢 PHASE 4 – Eskalationslevel aus Warnings
===================================================== */

/**
 * Erwartet:
 * Array von warnings aus earlyWarning.service
 *
 * Berechnet rein quantitativ:
 * 0–1   → stabil
 * 2–3   → erhöht
 * >3    → kritisch
 */
function getEscalationLevel(warnings = []) {

  if (!Array.isArray(warnings) || warnings.length === 0) {
    return {
      score: 0,
      level: 'stabil',
      label: '🟢 Stabil'
    };
  }

  // Score = Anzahl der Warnungen
  const score = warnings.length;

  let level = 'stabil';
  let label = '🟢 Stabil';

  if (score > 3) {
    level = 'kritisch';
    label = '🔴 Kritisch';
  }
  else if (score >= 2) {
    level = 'erhoeht';
    label = '🟡 Beobachtung';
  }

  return {
    score,
    level,
    label
  };
}

module.exports = {
  interpretExecutiveKpis,
  getEscalationLevel
};