// 📁 src/modules/qualitaetsradar/services/export/stats.export.data.service.js

const formularStatsModel =
  require('@qualitaetsradar-models/formular/formular.stats.model');

const massnahmenModel =
  require('@qualitaetsradar-models/massnahmen');

const { resolveKategorieId } =
  require('@utils/begehungen-kategorie.util');

const { getExecutiveKpis } =
  require('../kpi.aggregate.service');

const { getThemeRiskOverview } =
  require('../governance/themeRisk.service');

const { getTopRepeatedQuestions } =
  require('../governance/repeatRisk.service');

const { generateEarlyWarnings } =
  require('../governance/earlyWarning.service');

const { getEscalationLevel } =
  require('../kpi.interpretation.service');


// =====================================================
// 🧠 ENTERPRISE DATA BUILDER (REQ-FREI)
// =====================================================

async function buildStatsExportData({
  pgClient,
  mandant_id,
  query
}) {

  if (!pgClient) throw new Error('pgClient missing');
  if (!mandant_id) throw new Error('mandant_id missing');

  const allowedTabs = ['executive', 'risiken', 'operativ'];
  const tab = allowedTabs.includes(query?.tab)
    ? query.tab
    : 'executive';

  const includeExecutive = tab === 'executive';
  const includeRisiken = tab === 'risiken';
  const includeOperativ = tab === 'operativ';

  const { from, to, kategorie } = query || {};

  const kategorieId =
    await resolveKategorieId(pgClient, mandant_id, kategorie);

  // 🔐 ENTERPRISE: immer alles definieren
  let executiveKpis = null;
  let themeRisks = [];
  let repeatRisks = [];
  let earlyWarnings = [];
  let escalation = null;

  let massnahmenStats = [];
  let sessionStats = [];
  let antwortStats = [];

  // =====================================================
  // TAB SWITCH
  // =====================================================

  switch (tab) {

    case 'executive':

      executiveKpis =
        await getExecutiveKpis(pgClient, mandant_id);

      earlyWarnings =
        generateEarlyWarnings({ executiveKpis });

      escalation =
        getEscalationLevel(earlyWarnings);

      break;


    case 'risiken':

      themeRisks =
        await getThemeRiskOverview(pgClient, mandant_id);

      repeatRisks =
        await getTopRepeatedQuestions(pgClient, mandant_id);

      earlyWarnings =
        generateEarlyWarnings({
          themeRisks,
          repeatRisks
        });

      escalation =
        getEscalationLevel(earlyWarnings);

      break;


      case 'operativ': {
        const [
          antwort,
          sessions,
          stats
        ] = await Promise.all([
          formularStatsModel.getAntwortStatistik(
            pgClient,
            mandant_id,
            { from, to, kategorie: kategorieId }
          ),
          formularStatsModel.getSessionStatistik(
            pgClient,
            mandant_id,
            { from, to, kategorie: kategorieId }
          ),
          massnahmenModel.getStats(
            pgClient,
            mandant_id
          )
        ]);
      
        antwortStats = antwort || [];
        sessionStats = sessions || [];
        massnahmenStats = stats || [];
      
        break;
      }
      
      }
      
      // =====================================================
  // SAFE RETURN
  // =====================================================

  return {
    activeTab: tab,

    includeExecutive,
    includeRisiken,
    includeOperativ,

    from,
    to,
    selectedKategorie: kategorie || null,

    executiveKpis,
    themeRisks,
    repeatRisks,
    earlyWarnings,
    escalation,

    sessionStats,
    antwortStats,
    massnahmenStats
  };
}

module.exports = {
  buildStatsExportData
};