// 📁 src/utils/dbErrorHelper.js
// Einheitliches Fehlerhandling für PostgreSQL-Fehler
// ➕ sorgt für konsistente ❌-Fehlertexte in allen Modellen

function mapPostgresError(err) {
  if (!err || !err.code) {
    return err;
  }

  let userMessage = '❌ Datenbankfehler.';
  let devMessage = err.message;

  switch (err.code) {
    case '23505': // unique_violation
      userMessage = '❌ Dieser Eintrag existiert bereits.';
      break;
    case '23503': // foreign_key_violation
      userMessage = '❌ Der Eintrag ist noch verknüpft und kann nicht gelöscht werden.';
      break;
    case '23502': // not_null_violation
      userMessage = `❌ Pflichtfeld fehlt: ${err.column || 'Unbekannt'}`;
      break;
    case '22P02': // invalid_text_representation (z.B. UUID-Fehler)
      userMessage = '❌ Ungültiges Eingabeformat (z. B. falsche UUID).';
      break;
    case '42703': // undefined_column
      userMessage = '❌ Ungültige Spalte in der Datenbankabfrage.';
      break;
    case '42601': // syntax_error
      userMessage = '❌ Datenbankabfrage fehlerhaft (Syntax).';
      break;
    default:
      userMessage = `❌ Unerwarteter Datenbankfehler (${err.code}).`;
      break;
  }

  const wrappedError = new Error(userMessage);
  wrappedError.original = err;       // Original-Fehler anhängen (für Logging)
  wrappedError.code = err.code;      // Postgres-Fehlercode
  wrappedError.devMessage = devMessage; // Developer-Info

  return wrappedError;
}

// 🔒 Sicherheitsverletzungen aus DB-Triggern (z. B. SECURITY_VIOLATION)
function mapSecurityViolation(err) {
  if (!err || !err.message) return null;

  if (err.message.includes('auditlogs.view')) {
    return {
      type: 'warning',
      text: '🔒 Audit-Logs dürfen ausschließlich Admins oder Superadmins zugewiesen werden.'
    };
  }
  
  if (err.message.includes('SECURITY_VIOLATION')) {
    return {
      type: 'warning',
      text: '🔒 Diese Aktion ist aus Sicherheitsgründen nicht erlaubt.'
    };
  }
  

  return null;
}

module.exports = { mapPostgresError, mapSecurityViolation };
