// 📁 src/modules/qualitaetsradar/controllers/stats/stats.overview.controller.js

const { formular, massnahmen } = require('../../models');
const { resolveKategorieId } = require('@utils/begehungen-kategorie.util');
const translate = require('@utils/translate.util');
const kpiService = require('../../services/kpi.aggregate.service');
const { getKpiColor } = require('@utils/kpiColor.util');
const {
  getThemeRiskOverview
} = require('../../services/governance/themeRisk.service');
const {
  getTopRepeatedQuestions
} = require('../../services/governance/repeatRisk.service');

const {
  interpretExecutiveKpis,
  getEscalationLevel
} = require('../../services/kpi.interpretation.service');

const {
  generateEarlyWarnings
} = require('../../services/governance/earlyWarning.service');

exports.overview = async (req, res) => {
  try {
    const user = req.session?.tenantUser;    const b = user?.begehungen;
    const mandant_id = user?.mandant_id || req.mandant_id;

    let { from, to, kategorie } = req.query;

    /* =====================================================
       🔐 ROLLEN-STATUS
    ===================================================== */

    const isSystem =
      user?.system_role === 'admin' ||
      user?.system_role === 'superadmin';

    const isGovernance =
      user?.permissions?.includes('begehungen.governance');

    const isQMB = b?.role === 'qmb';
    const isExpert = b?.role === 'expert';

    const mustScopeByTheme =
      !isSystem &&
      !isGovernance &&
      !isQMB &&
      isExpert;

    /* =====================================================
       🔒 PRÜFBEREICHE FÜR FILTER (Dropdown)
    ===================================================== */

    let kategorienRes;

    if (mustScopeByTheme) {

      if (!Array.isArray(b.themes) || b.themes.length === 0) {
        return res.status(403).render('error', {
          title: 'Zugriff verweigert',
          errorMessage: 'Kein Fachbereich zugewiesen.',
          errorCode: 403
        });
      }

      kategorienRes = await req.pgClient.query(
        `
        SELECT uuid, titel
        FROM begehungen_pruefbereiche
        WHERE mandant_id = $1
          AND aktiv = true
          AND theme = ANY($2)
        ORDER BY titel
        `,
        [mandant_id, b.themes]
      );

    } else {

      // QMB / Governance / System → alles
      kategorienRes = await req.pgClient.query(
        `
        SELECT uuid, titel
        FROM begehungen_pruefbereiche
        WHERE mandant_id = $1
          AND aktiv = true
        ORDER BY titel
        `,
        [mandant_id]
      );

    }

    /* =====================================================
       🔒 QUERY-KATEGORIE VALIDIEREN (WICHTIG!)
    ===================================================== */

    let kategorieId = null;

    if (kategorie) {

      const allowedIds = kategorienRes.rows.map(k => k.uuid);

      if (!allowedIds.includes(kategorie)) {
        return res.status(403).render('error', {
          title: 'Zugriff verweigert',
          errorMessage: 'Unzulässige Kategorie ausgewählt.',
          errorCode: 403
        });
      }

      kategorieId = await resolveKategorieId(
        req.pgClient,
        mandant_id,
        kategorie
      );
    }

    /* =====================================================
       📊 STATS OPTIONEN (Scope!)
    ===================================================== */

    const statsOptions = {
      from,
      to,
      kategorie: kategorieId,
      themes: mustScopeByTheme ? b.themes : null
    };

/* =====================================================
   🔐 EXECUTIVE KPIs + THEME RISKS + REPEAT RISKS
===================================================== */

let executiveKpis = null;
let themeRisks = null;
let repeatRisks = null;
let executiveInterpretation = null;
let earlyWarnings = [];
let escalation = null;

if (isSystem || isGovernance || isQMB) {

  executiveKpis = await kpiService.getExecutiveKpis(
    req.pgClient,
    mandant_id
  );

  themeRisks = await getThemeRiskOverview(
    req.pgClient,
    mandant_id
  );

  repeatRisks = await getTopRepeatedQuestions(
    req.pgClient,
    mandant_id
  );

  // 🟢 Interpretation
  executiveInterpretation =
    interpretExecutiveKpis(executiveKpis);

  // 🟢 Early Warnings
  earlyWarnings = generateEarlyWarnings({
    executiveKpis,
    themeRisks,
    repeatRisks
  });

  // 🟢 Eskalationslevel
  escalation = getEscalationLevel(earlyWarnings);
}

/* =====================================================
   📊 STANDARD STATISTIKEN
===================================================== */

const [
  antwortStats,
  sessionStats,
  massnahmenStats
] = await Promise.all([
  formular.getAntwortStatistik(
    req.pgClient,
    mandant_id,
    statsOptions
  ),
  formular.getSessionStatistik(
    req.pgClient,
    mandant_id,
    statsOptions
  ),
  massnahmen.getStats(
    req.pgClient,
    mandant_id,
    statsOptions
  )
]);

res.render('stats/stats', {
  layout: 'layout',
  title: '📊 Statistiken',
  antwortStats,
  sessionStats,
  massnahmenStats,
  executiveKpis,
  themeRisks,
  repeatRisks,
  executiveInterpretation,
earlyWarnings,
escalation,
  getKpiColor,
  kategorien: kategorienRes.rows,
  selectedKategorie: kategorie || '',
  user,
  csrfToken: req.csrfToken(),
  req,
  t: translate
});

} catch (err) {
  console.error('[stats.overview] ❌', err.stack || err);

  return res.status(500).render('error', {
    layout: 'layout',
    title: 'Statistikfehler',
    errorCode: 500,
    errorTitle: 'Fehler',
    errorMessage: 'Statistiken konnten nicht geladen werden.'
  });
}
};