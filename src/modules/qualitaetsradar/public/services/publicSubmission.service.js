const sanitizeHtml = require('sanitize-html');

/**
 * 🧠 Speichert Public-Antworten
 * - Kein User
 * - Kein Session-Kontext
 * - Kein Maßnahmen-Trigger
 */
exports.savePublicSubmission = async (
  pgClient,
  {
    mandant_id,
    token_id,
    antworten = []
  }
) => {
  if (!Array.isArray(antworten)) {
    throw new Error('Antworten müssen ein Array sein');
  }

  for (const a of antworten) {
    if (!a?.frage_id) continue;

    const kommentar = a.kommentar
      ? sanitizeHtml(String(a.kommentar), {
          allowedTags: [],
          allowedAttributes: {}
        })
      : null;

    let antwortValue = a.antwort;

    // CheckboxGroup → JSON
    if (Array.isArray(antwortValue)) {
      antwortValue = JSON.stringify(
        antwortValue.map(v => String(v).trim()).filter(Boolean)
      );
    } else {
      antwortValue = String(antwortValue || '').trim();
    }

    await pgClient.query(
      `
      INSERT INTO begehungen_antworten (
        mandant_id,
        session_id,
        frage_id,
        antwort,
        kommentar,
        source,
        created_at
      )
      VALUES ($1, NULL, $2, $3, $4, 'public', now())
      `,
      [
        mandant_id,
        a.frage_id,
        antwortValue,
        kommentar
      ]
    );
  }

  // 🔒 Token wird **nicht** hier invalidiert
  // → das bleibt Controller-Entscheidung
};
