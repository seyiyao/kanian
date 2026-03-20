const publicTokenModel = require('../models/publicToken.model');
const formularModel = require('@qualitaetsradar-models/formular');
const sanitizeHtml = require('sanitize-html');
const { audit } = require('@utils/audit/audit.helper');
const AUDIT = require('@utils/audit/audit.actions');

const isUuid = v =>
  typeof v === 'string' && /^[0-9a-fA-F-]{36}$/.test(v);

exports.renderPublicForm = async (req, res) => {
  try {
    const { token } = req.params;
    const tokenRow = await publicTokenModel.getValidToken(req.pgClient, token);

    if (!tokenRow) {
      return res.status(410).render('public-form-expired', {
        layout: 'public-layout'
      });
    }

    const fragen = await formularModel.getFragenZuKategorie(
      req.pgClient,
      tokenRow.mandant_id,
      tokenRow.pruefbereich_id
    );

    await audit(
      null,
      tokenRow.mandant_id,
      req.tenantSlug,
      AUDIT.PUBLIC_FORM_OPENED,
      'Public Formular geöffnet',
      { tokenId: tokenRow.uuid },
      req.originalUrl
    );

    res.render('public-form', {
      layout: 'public-layout',
      fragen,
      token
    });
  } catch (err) {
    console.error('[public.renderForm] ❌', err);
    res.status(500).render('error', { errorMessage: 'Fehler beim Laden.' });
  }
};

exports.submitPublicForm = async (req, res) => {
  try {
    const { token } = req.params;
    const tokenRow = await publicTokenModel.getValidToken(req.pgClient, token);

    if (!tokenRow) {
      return res.status(410).render('public-form-expired', {
        layout: 'public-layout'
      });
    }

    const antworten = req.body?.antworten || {};
    const values = Array.isArray(antworten)
      ? antworten
      : Object.values(antworten);

    for (const a of values) {
      if (!isUuid(a.frage_id)) continue;

      const kommentar = a.kommentar
        ? sanitizeHtml(a.kommentar, { allowedTags: [], allowedAttributes: {} })
        : null;

      let antwort = a.antwort;
      if (Array.isArray(antwort)) {
        antwort = JSON.stringify(antwort.filter(Boolean));
      } else {
        antwort = String(antwort || '').trim();
      }

      await formularModel.saveAntwort(req.pgClient, {
        session_id: null,
        mandant_id: tokenRow.mandant_id,
        frage_id: a.frage_id,
        antwort,
        kommentar,
        user_id: null,
        source: 'public'
      });
    }

    await publicTokenModel.invalidateToken(req.pgClient, tokenRow.uuid);

    await audit(
      null,
      tokenRow.mandant_id,
      req.tenantSlug,
      AUDIT.PUBLIC_FORM_SUBMITTED,
      'Public Formular abgeschickt',
      { tokenId: tokenRow.uuid },
      req.originalUrl
    );

    res.render('public-form-success', {
      layout: 'public-layout'
    });
  } catch (err) {
    console.error('[public.submitForm] ❌', err);
    res.status(500).render('error', {
      errorMessage: 'Fehler beim Absenden.'
    });
  }
};
