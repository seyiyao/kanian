'use strict';

const { addIgnore } =
  require('@qualitaetsradar-models/massnahmen');

const { audit } = require('@utils/audit/audit.helper');
const AUDIT = require('@utils/audit/audit.actions');

const {
  flashSuccessAndRedirect,
  flashErrorAndRedirect
} = require('@utils/flash');

exports.loeschen = async (req, res) => {

  try {

    const {
      frage_id,
      pruefbereich_id,
      session_id,
      from,
      to,
      kategorie
    } = req.body;

    if (!frage_id || !pruefbereich_id || !session_id) {
      return flashErrorAndRedirect(
        req,
        res,
        '❌ Unvollständige Daten zum Verwerfen.',
        '/qualitaetsradar/actions/grouped'
      );
    }

    const userId = req.session.tenantUser.id;

    await addIgnore(
      req.pgClient,
      req.mandant_id,
      frage_id,
      pruefbereich_id,
      session_id,
      userId
    );

    await audit(
      req.session.tenantUser, // 🔥 GANZER USER, nicht nur ID!
      req.mandant_id,
      req.tenantSlug,
      AUDIT.MASSNAHME_VERWORFEN.key,
      'Vorschlag analytisch verworfen',
      {
        event_type: AUDIT.MASSNAHME_VERWORFEN.category,
        metadata: {
          frage_id,
          pruefbereich_id,
          session_id
        }
      },
      req.originalUrl
    );

    const query = new URLSearchParams({
      from: from || '',
      to: to || '',
      kategorie: kategorie || ''
    }).toString();

    return flashSuccessAndRedirect(
      req,
      res,
      '✅ Vorschlag verworfen.',
      `/qualitaetsradar/actions/grouped?${query}`
    );

  } catch (err) {

    console.error('[actions.loeschen] ❌', err);

    return flashErrorAndRedirect(
      req,
      res,
      '❌ Fehler beim Verwerfen.',
      '/qualitaetsradar/actions/grouped'
    );

  }

};