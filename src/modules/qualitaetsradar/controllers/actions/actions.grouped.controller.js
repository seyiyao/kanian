// 📁 src/modules/qualitaetsradar/controllers/actions/actions.grouped.controller.js

const { massnahmen } = require('../../models');
const Team = require('@tenant/models/team.model');
const escapeHtml = require('escape-html');

const { audit } = require('@utils/audit/audit.helper');
const AUDIT = require('@utils/audit/audit.actions');
const {
  mapTicketStatus,
    mapUrgency,
  mapAnswer
} = require('@utils/translate.util');

const {
  flashErrorAndRedirect
} = require('@utils/flash');

const { isUUID } = require('@utils/type.utils');

const Pruefbereiche =
  require('@qualitaetsradar-models/management/pruefbereiche');

// --------------------------------------------------
// Pagination helper (NICHT ÄNDERN)
// --------------------------------------------------
function getPagination(req, { defaultLimit = 20, maxLimit = 100 } = {}) {
  const query = req.query || {};
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(
    Math.max(parseInt(query.limit, 10) || defaultLimit, 1),
    maxLimit
  );
  const offset = (page - 1) * limit;

  return { page, limit, offset };
}

// --------------------------------------------------
// 📊 Übersicht Vorschläge & Offene
// --------------------------------------------------
exports.overviewGrouped = async (req, res) => {
  try {
    const { from, to } = req.query;
    const kategorie = isUUID(req.query.kategorie)
      ? req.query.kategorie
      : null;

      // --------------------------------------------------
// 🔐 Theme Scope (Expert nur eigene Themen)
// --------------------------------------------------

const user = req.session.tenantUser;
const b = user?.begehungen;

// 🔐 STRICT OWNERSHIP (Enterprise)
const executorFilter = user.id;

const themes =
  b?.role === 'expert' &&
  Array.isArray(b.themes) &&
  b.themes.length > 0
    ? b.themes
    : null;

    const { page, limit, offset } = getPagination(req);

    // --------------------------------------------------
    // 🔢 Zählen (für Pagination)
    // --------------------------------------------------
    const totalCount = await massnahmen.getGroupedVorschlaege(
      req.pgClient,
      req.mandant_id,
      {
        from,
        to,
        kategorie,
        countOnly: true,
        themes,
        created_by: executorFilter // 👈 HIER
      }
    );

    const totalPages = Math.max(1, Math.ceil(totalCount / limit));

    // --------------------------------------------------
    // 📋 Gruppierte Vorschläge
    // --------------------------------------------------
    const rawGrouped = await massnahmen.getGroupedVorschlaege(
      req.pgClient,
      req.mandant_id,
      {
        from,
        to,
        kategorie,
        limit,
        offset,
        themes,
        created_by: executorFilter // 👈 HIER
      }
    );

    // --------------------------------------------------
    // ✅ ANREICHERN: fachlicher Theme-Scope (🔥 DAS FEHLTE 🔥)
    // --------------------------------------------------
    const grouped = rawGrouped.map(g => ({
      ...g,

      // ⚠️ WICHTIG:
      // dieses Feld wird im EJS + Freigabe-Controller benutzt
      // QMB = egal
      // Expert = nur wenn theme passt
      kategorie_theme: g.kategorie_theme || g.theme || null
    }));

    // --------------------------------------------------
    // 📂 Offene Maßnahmen
    // --------------------------------------------------
    const offeneAlle = await massnahmen.getAll(
      req.pgClient,
      req.mandant_id,
      {
        status: 'offen',
        kategorie,
        from,
        to,
        limit: 100000,
        offset: 0,
        themes
      }
    );

    const offeneMassnahmen = offeneAlle.filter(m => m.ticket_id);
    const offeneCount = offeneMassnahmen.length;

    // --------------------------------------------------
    // 👥 Teams
    // --------------------------------------------------
    const teams = await Team.getAllByTenant(
      req.pgClient,
      req.mandant_id
    );

    // --------------------------------------------------
    // 🧩 Kategorien / Prüfbereiche
    // --------------------------------------------------
    const kategorien = await Pruefbereiche.getActivePruefbereiche(
      req.pgClient,
      req.mandant_id,
      {
        begehungen: req.session.tenantUser
      }
    );

    // --------------------------------------------------
    // 🔐 CSRF
    // --------------------------------------------------
    let csrfToken = '';
    try {
      csrfToken = req.csrfToken();
    } catch (err) {
      // CSRF optional
    }

    // --------------------------------------------------
    // 🎨 Render
    // --------------------------------------------------
    res.render('actions/actions-grouped', {
      layout: 'layout',
      title: 'Maßnahmen – Vorschläge & Offene',

      grouped,
      offeneMassnahmen,
      offeneCount,
      kategorien,

      filters: { from, to, kategorie },
      teams,
      csrfToken,
      pagination: { page, totalPages, totalCount, limit },

      user: req.session.tenantUser,
      escapeHtml,
      mapTicketStatus,
            mapUrgency,
      mapAnswer
    });

    // --------------------------------------------------
    // 🧾 Audit
    // --------------------------------------------------
    await audit(
  req.session.tenantUser.id,
      req.mandant_id,
      req.tenantSlug,
      AUDIT.MASSNAHME_OVERVIEW,
      'Übersicht Vorschläge & Offene geladen',
      { from, to, kategorie, page },
      req.originalUrl
    );
  } catch (err) {
    console.error('[actions.grouped] ❌', err);
    return flashErrorAndRedirect(
      req,
      res,
      '❌ Fehler beim Laden der Gruppierung.',
      '/qualitaetsradar'
    );
  }
};
