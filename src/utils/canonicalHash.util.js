const crypto = require('crypto');

function canonicalHash({
  mandant_id,
  frage,
  answer_set_key,
  answer_set_version,
  pruefbereich_id
}) {

  if (
    mandant_id == null ||
    frage == null ||
    !answer_set_key ||
    !answer_set_version ||
    !pruefbereich_id
  ) {
    throw new Error(
      'canonicalHash: Pflichtparameter fehlen.'
    );
  }

  // 🔒 Deterministische Normalisierung
  const normalized = String(frage)
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' '); // 🔐 Whitespace-Konsolidierung

  return crypto
    .createHash('sha256')
    .update(
      String(mandant_id) + '|' +
      normalized + '|' +
      String(answer_set_key) + '|' +
      String(answer_set_version) + '|' +
      String(pruefbereich_id)
    )
    .digest('hex');
}

module.exports = { canonicalHash };