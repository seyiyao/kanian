'use strict';

/**
 * =====================================================
 * Audit Format Utilities
 * - Timestamp Format
 * - Text Sanitizing
 * =====================================================
 */


/* =====================================================
   Timestamp Format
===================================================== */

function parseAuditTimestamp(ts) {

  if (!ts) return '-';

  try {

    const date = ts instanceof Date
      ? ts
      : new Date(ts);

    if (isNaN(date.getTime())) {
      return '-';
    }

    return date.toLocaleString('de-DE', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });

  } catch (err) {
    return '-';
  }

}


/* =====================================================
   Text Sanitizer
   - verhindert null / undefined
   - verhindert HTML Injection
===================================================== */

function sanitizeText(value) {

  if (value === null || value === undefined) {
    return '-';
  }

  const text = String(value);

  return text
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .trim();

}


module.exports = {
  parseAuditTimestamp,
  sanitizeText
};