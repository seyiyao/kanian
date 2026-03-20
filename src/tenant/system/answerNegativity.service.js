const { isNegativeAnswer } = require('./answerSets.util');
const answerSetsModel = require('./answerSets.model');

/**
 * 🔐 PERFORMANCE-SAFE VERSION
 * - Kein erzwungener DB-Zugriff
 * - answerSet optional übergeben
 */
async function isAntwortNegativ({
  answer,
  answer_set_key,
  answer_set_version,
  pgClient,
  answerSet // 🔥 optional vorab geladen
}) {
  if (!answer) return false;

  let scaleDefinition = answerSet?.scale_definition || null;

  // 🔐 Nur wenn wirklich explizit benötigt
  if (!scaleDefinition && answer_set_key && answer_set_version && pgClient) {
    const loaded = await answerSetsModel.getAnswerSet(
      pgClient,
      answer_set_key,
      answer_set_version
    );
    scaleDefinition = loaded?.scale_definition || null;
  }

  return isNegativeAnswer(answer, scaleDefinition);
}

module.exports = {
  isAntwortNegativ
};
