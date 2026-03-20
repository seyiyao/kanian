// 📁 src/tenant/system/answerSets.util.js

const NEGATIVE_KEYS = new Set([
  'NEIN',
  'NO',
  'NON',
  'FALSE',
  '0',
  'NOK',
  'NICHT_ERFUELLT',
  'TEILWEISE'
]);

const NEUTRAL_KEYS = new Set([
  'NICHT_ZUTREFFEND',
  'N/A',
  'NA',
  'NOT_APPLICABLE'
]);

function normalize(v) {
  return String(v).trim().toUpperCase();
}

function isNumeric(v) {
  return v !== null && v !== '' && !isNaN(v);
}

/**
 * 🔐 ENTERPRISE NEGATIV-ENTSCHEIDUNG
 *
 * Unterstützt:
 * - Text (Ja/Nein)
 * - Checkbox (Array / JSON-Array)
 * - Skala über answerSet.scale_definition
 *
 * Erwartet:
 * answerSet = {
 *   key,
 *   label,
 *   version,
 *   scale_definition: {
 *     type: 'scale',
 *     negative_threshold: number,
 *     ...
 *   }
 * }
 */
function isNegativeAnswer(answer, answerSet = null) {
  if (answer == null) return false;

  // 🔁 Array direkt
  if (Array.isArray(answer)) {
    return answer.some(v => isNegativeAnswer(v, answerSet));
  }

  // 🔁 JSON-Array als String
  if (typeof answer === 'string' && answer.trim().startsWith('[')) {
    try {
      const parsed = JSON.parse(answer);
      if (Array.isArray(parsed)) {
        return parsed.some(v => isNegativeAnswer(v, answerSet));
      }
    } catch {
      // ignore malformed JSON
    }
  }

  const value = normalize(answer);

  // 🚫 Neutral blockieren
  if (NEUTRAL_KEYS.has(value)) return false;

  // ❌ Klassische Negativ-Keys
  if (NEGATIVE_KEYS.has(value)) return true;

  // 📉 Skalen-Logik (ENTERPRISE FIX)
  const scale = answerSet?.scale_definition || null;

  if (
    scale &&
    scale.type === 'scale' &&
    isNumeric(answer) &&
    typeof scale.negative_threshold === 'number'
  ) {
    return Number(answer) <= scale.negative_threshold;
  }

  return false;
}

module.exports = {
  isNegativeAnswer,
  NEGATIVE_KEYS,
  NEUTRAL_KEYS
};