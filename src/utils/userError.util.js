// 📁 src/utils/userError.util.js

/**
 * Liste an bekannten/erwarteten Business-Fehlern,
 * die wir dem User direkt anzeigen dürfen.
 */
const SAFE_MESSAGES = [
  'Kategorie wird noch verwendet.',
  'E-Mail bereits vergeben.',
  'Ungültige Zugangsdaten.',
  'Passwort zu schwach.'
];

/** 
 * Gibt eine sichere Fehlermeldung zurück,
 * ohne interne Details (SQL, Stacktrace etc.).
 *
 * @param {Error|string} err - Fehlerobjekt oder -string
 * @param {string} fallback - Fallback-Message für unbekannte Fehler
 * @returns {string} - Sichere Meldung für den User
 */
function userError(err, fallback = '❌ Ein unerwarteter Fehler ist aufgetreten.') {
  if (!err) return fallback;

  const message = typeof err === 'string' ? err : err.message;

  // Nur whitelisted Messages durchlassen
  if (SAFE_MESSAGES.includes(message)) {
    return message;
  }

  // Alles andere → generischer Fallback
  return fallback;
}

module.exports = { userError, SAFE_MESSAGES };
