const { formular, massnahmen } = require('../../models');
const { resolveKategorieId } = require('@utils/begehungen-kategorie.util');

exports.json = async (req, res) => {
  try {
    const mandant_id = req.session?.user?.mandant_id || req.mandant_id;
    let { from, to, kategorie } = req.query;

    const user = req.session?.tenantUser;
    const b = user?.begehungen;

    /* =====================================================
       🔐 ROLLEN-SCOPE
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

    const themes =
      mustScopeByTheme &&
      Array.isArray(b?.themes) &&
      b.themes.length > 0
        ? b.themes
        : null;

    /* =====================================================
       🔎 Kategorie auflösen
    ===================================================== */

    const kategorieId = await resolveKategorieId(
      req.pgClient,
      mandant_id,
      kategorie
    );

    /* =====================================================
       📊 Statistiken laden
    ===================================================== */

    const [
      antwortStats,
      sessionStats,
      massnahmenStats
    ] = await Promise.all([
      formular.getAntwortStatistik(
        req.pgClient,
        mandant_id,
        {
          from,
          to,
          kategorie: kategorieId,
          themes
        }
      ),
      formular.getSessionStatistik(
        req.pgClient,
        mandant_id,
        {
          from,
          to,
          kategorie: kategorieId,
          themes
        }
      ),
      massnahmen.getStats(
        req.pgClient,
        mandant_id,
        {
          from,
          to,
          kategorie: kategorieId,
          themes
        }
      )
    ]);

    /* =====================================================
       📤 Response
    ===================================================== */

    res.json({
      antwortStats,
      sessionStats,
      massnahmenStats
    });

  } catch (err) {
    console.error('[stats.json] ❌', err.stack || err);
    res.status(500).json({ error: 'Fehler beim Laden der Statistik.' });
  }
};