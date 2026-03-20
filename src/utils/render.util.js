/**
 * Einheitliche Unauthorized-Seite anzeigen
 * @param {object} res - Express Response
 * @param {string} title - Seitentitel
 * @param {string} message - Fehlermeldung
 */
function renderUnauthorized(res, title = 'Zugriff verweigert', message = '🚫 Keine Berechtigung.') {
    return res.status(403).render('unauthorized', {
      title,
      errorMessage: message
    });
  }
  
  module.exports = {
    renderUnauthorized
  };
  