// 📁 src/modules/qualitaetsradar/admin/services/actions.service.js

const { massnahmen: massnahmenModel } = require('../models');
const sanitizeHtml = require('sanitize-html');
const { normalizeAnswer } = require('@utils/normalizeAnswer.util');
const { audit } = require('@utils/audit/audit.helper');
const ACTIONS = require('@utils/audit/audit.actions');
const similarity = require('string-similarity');
const notificationService = require('@tenant/services/notification.service');
const {
  isAntwortNegativ
} = require('@tenant/system/answerNegativity.service');

// Eingaben bereinigen
function cleanInput(str) {
  return sanitizeHtml(String(str || '').trim(), {
    allowedTags: [],
    allowedAttributes: {}
  });
}

// 🔎 Ähnliche Maßnahmen für Dubletten-Prüfung
exports.checkSimilar = async (pgClient, mandant_id, text) => {
  const candidates = await massnahmenModel.findSimilarMassnahmen(pgClient, mandant_id, text);

  if (!candidates || candidates.length === 0) return [];

  return candidates
    .map(c => ({
      ...c,
      score: similarity.compareTwoStrings(
        (c.massnahme_text || c.beschreibung || '').toLowerCase(),
        String(text || '').toLowerCase()
      )
    }))
    .filter(c => c.score >= 0.4)
    .sort((a, b) => b.score - a.score);
};

// 🟦 Erledigen
exports.erledigen = async (
  pgClient,
  massnahmeId,
  userId,
  mandant_id,
  tenantSlug,
  url = '-'
) => {
  const m = await massnahmenModel.updateStatus(
    pgClient,
    massnahmeId,
    'erledigt',
    mandant_id
  );
  
  await audit(
    { id: userId },
    mandant_id,
    tenantSlug,
    ACTIONS.MASSNAHME_ERLEDIGT.key,
    `Maßnahme ${massnahmeId} erledigt`,
    {
      event_type: ACTIONS.MASSNAHME_ERLEDIGT.category,
      entity: 'begehungen_massnahme',
      metadata: { massnahmeId }
    },
    url,
    'Begehungen'
  );

  return m;
};

/**
 * 🔥 ZENTRALE LOGIK (SICHER & KONSISTENT)
 * - Negative Antworten → Vorschlag/Bestätigung
 * - Freitext → wenn nicht-negativ & String non vide (SYSTEM only)
 */
exports.checkAndAddVorschlag = async (
  pgClient,
  {
    mandant_id,
    session_id,
    frage_id,
    antwort,
    kommentar,
    user_id,
    form_nr,
    tenantSlug,
    url = '-'
  }
) => {
  if (!mandant_id || !session_id || !frage_id) return;
  if (antwort == null) return;

  const answerClean = normalizeAnswer(cleanInput(antwort));
  if (!answerClean || answerClean === '—') return;

  const isNegativ = await isAntwortNegativ({ answer: answerClean });

  // 🔒 KEIN INSERT IN MASSNAHMEN
  // Vorschläge sind rein analytisch (grouped view)

  if (isNegativ) {
    await audit(
      { id: user_id },
      mandant_id,
      tenantSlug,
      ACTIONS.CHECKLIST_SUBMIT.key,
      'Negative Antwort erkannt',
      {
        event_type: ACTIONS.CHECKLIST_SUBMIT.category,
        entity: 'begehungen_antwort',
        metadata: {
          frage_id,
          session_id,
          form_nr
        }
      },
      url,
      'Begehungen'
    );
  }

  return;
};