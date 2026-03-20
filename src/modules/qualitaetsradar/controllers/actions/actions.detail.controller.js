// 📁 src/modules/qualitaetsradar/controllers/actions/actions.detail.controller.js

const { massnahmen } = require('../../models');
const escapeHtml = require('escape-html');
const { audit } = require('@utils/audit/audit.helper');
const AUDIT = require('@utils/audit/audit.actions');

const {
  flashErrorAndRedirect
} = require('@utils/flash');

exports.detail = async (req, res) => {
  try {
    const id = req.params.id;
    const mandant_id = req.session?.user?.mandant_id || req.mandant_id;

    const rows = await massnahmen.getAll(
      req.pgClient,
      mandant_id,
      { uuid: id }
    );

    if (!rows || rows.length === 0) {
      return flashErrorAndRedirect(
        req, res,
        '❌ Maßnahme nicht gefunden.',
        '/qualitaetsradar/actions/grouped'
      );
    }

    const massnahme = rows[0];
    const bestaetigungen = await massnahmen.getBestaetigungen(
      req.pgClient,
      id
    );

    let csrfToken = '';
    try {
      csrfToken = req.csrfToken();
    } catch (err) {
      // CSRF optional – nichts tun
    }
    res.render('checklist-massnahme-detail', {
      layout: 'layout',
      title: '📌 Maßnahme-Detail',
      massnahme,
      bestaetigungen,
      csrfToken,
      user: req.session.tenantUser,
      escapeHtml
    });

    await audit(
  req.session.tenantUser.id,
      mandant_id,
      req.tenantSlug,
      AUDIT.MASSNAHME_DETAIL,
      `Detailansicht Maßnahme ${id}`,
      { massnahmeId: id },
      req.originalUrl
    );
  } catch (err) {
    console.error('[actions.detail] ❌', err);
    return flashErrorAndRedirect(
      req, res,
      '❌ Fehler beim Laden der Maßnahme.',
      '/qualitaetsradar/actions/grouped'
    );
  }
};
