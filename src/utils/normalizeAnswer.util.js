/**
 * 🔧 Zentrale Antwort-Normalisierung
 * - JS & SQL-kompatibel
 * - verhindert Dubletten
 * - stabil für Gruppierung & Drilldown
 */
function normalizeAnswer(value) {
    if (value == null) return '—';
  
    return String(value)
      .trim()
      .toLowerCase()
      .normalize('NFD')               // Umlaute trennen
      .replace(/[\u0300-\u036f]/g, '')// Akzente entfernen
      .replace(/[.,;:!?]/g, '')       // Satzzeichen entfernen
      .replace(/\s+/g, ' ');          // Whitespace normalisieren
  }
  
  module.exports = { normalizeAnswer };
  