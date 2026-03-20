'use strict';

/**
 * 🟢 EARLY WARNING ENGINE
 *
 * PURE INTERPRETATION LAYER
 *
 * - Keine DB-Zugriffe
 * - Keine Statusänderungen
 * - Keine Seiteneffekte
 * - Keine Mutationen von Eingabedaten
 *
 * Nur Analyse.
 */

function generateEarlyWarnings(input = {}) {

  const executiveKpis = input?.executiveKpis || null;
  const themeRisks = Array.isArray(input?.themeRisks)
    ? [...input.themeRisks]
    : [];

  const repeatRisks = Array.isArray(input?.repeatRisks)
    ? [...input.repeatRisks]
    : [];

  const warnings = [];

  /* =====================================================
     1️⃣ THEME TREND WARNINGS
  ===================================================== */

  for (const theme of themeRisks) {

    const trend = Number(theme?.trendDelta) || 0;
    const offene = Number(theme?.offeneMassnahmen) || 0;

    if (!theme?.theme) continue;

    // Trend > 5%
    if (trend > 5) {
      warnings.push({
        level: 'warning',
        type: 'trend',
        theme: theme.theme,
        message:
          `Negativtrend im Bereich ${theme.theme} (+${trend.toFixed(2)}%)`
      });
    }

    // Trend > 10%
    if (trend > 10) {
      warnings.push({
        level: 'critical',
        type: 'trend_escalation',
        theme: theme.theme,
        message:
          `Stark steigende Negativquote im Bereich ${theme.theme}`
      });
    }

    // Cluster Risk
    if (offene > 3) {
      warnings.push({
        level: 'warning',
        type: 'cluster',
        theme: theme.theme,
        message:
          `Mehr als 3 offene Maßnahmen im Bereich ${theme.theme}`
      });
    }
  }

  /* =====================================================
     2️⃣ REPEAT RISKS
  ===================================================== */

  for (const risk of repeatRisks) {

    const anzahl = Number(risk?.anzahl) || 0;

    if (!risk?.frageTitel) continue;

    if (anzahl >= 3) {
      warnings.push({
        level: 'warning',
        type: 'structural',
        theme: risk.theme || null,
        message:
          `Wiederkehrendes Problem: "${risk.frageTitel}" ` +
          `im Bereich ${risk.pruefbereich} (${anzahl}x in 6 Monaten)`
      });
    }

    if (anzahl >= 5) {
      warnings.push({
        level: 'critical',
        type: 'structural_escalation',
        theme: risk.theme || null,
        message:
          `Strukturelles Risiko: "${risk.frageTitel}" ` +
          `im Bereich ${risk.pruefbereich} (${anzahl}x)`
      });
    }
  }

  /* =====================================================
     3️⃣ GLOBALER NEGATIVTREND
  ===================================================== */

  if (executiveKpis && typeof executiveKpis === 'object') {

    const overallTrend =
      Number(executiveKpis?.negativeTrend) || 0;

    if (overallTrend > 5) {
      warnings.push({
        level: 'warning',
        type: 'global_trend',
        message:
          `Gesamt-Negativtrend steigt um ${overallTrend.toFixed(2)}%`
      });
    }

    if (overallTrend > 10) {
      warnings.push({
        level: 'critical',
        type: 'global_escalation',
        message:
          'Kritischer Gesamt-Negativtrend'
      });
    }
  }

  /* =====================================================
     4️⃣ Duplikate entfernen (deterministisch)
  ===================================================== */

  const unique = [];
  const seen = new Set();

  for (const w of warnings) {
    const key =
      `${w.level}|${w.type}|${w.theme || ''}|${w.message}`;

    if (!seen.has(key)) {
      seen.add(key);
      unique.push(Object.freeze({ ...w }));
    }
  }

  return Object.freeze(unique);
}

module.exports = {
  generateEarlyWarnings
};