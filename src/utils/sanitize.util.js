// src/utils/sanitize.util.js
const createDOMPurify = require('dompurify');
const { JSDOM } = require('jsdom');
const window = new JSDOM('').window;
const DOMPurify = createDOMPurify(window);

/**
 * Wandelt unsichere Zeichen in sichere HTML-Entities um.
 * Verhindert XSS in dynamisch gerenderten HTML-Templates.
 */
function escapeHtml(input) {
  return String(input ?? '').replace(/[<>&"]/g, (char) => {
    return {
      '<': '&lt;',
      '>': '&gt;',
      '&': '&amp;',
      '"': '&quot;',
    }[char] || char;
  });
}

/**
 * Säubert HTML-Inhalte für sichere Ausgabe
 * Erlaubt Formatierungen (Rich Content) aber entfernt XSS.
 */
function sanitizeHtml(input) {
  return DOMPurify.sanitize(String(input ?? ''), {
    ALLOWED_TAGS: false, // Default: alle sicheren Standard-Tags
    ALLOWED_ATTR: false
  });
}

module.exports = { escapeHtml, sanitizeHtml };
