// 📁 src/utils/label.helper.js
/**
 * Einheitliche Label-Helper (emoji-frei, SaaS-konform)
 * Greift auf labels.util.js zu und bietet zentrale Funktionen.
 */

const labels = require('./labels.util');

/**
 * Allgemeine Labelauflösung
 */
function resolve(module, group, key) {
  return labels[module]?.[group]?.[key]?.label
      || labels[module]?.[key]?.label
      || labels[module]?.[key]
      || key;
}

/**
 * Allgemeine Farbzuordnung
 */
function resolveColor(module, group, key) {
  return labels[module]?.[group]?.[key]?.color || 'secondary';
}

/**
 * Ticketspezifisches Label + Farbe
 */
function ticketStatusLabel(status) {
  const t = labels.tickets || {};
  return t[status] || { label: status || '–', color: 'neutral' };
}

// 🆕 Rollenabhängiges Wording für Tickets
function taskLabel(role) {
  return role === 'qm' ? 'Aufgabe' : 'Aufgabe';
}

module.exports = {
  resolve,
  resolveColor,
  ticketStatusLabel,
  taskLabel // ✅ exportieren
};

