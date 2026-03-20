// 📁 src/utils/date.util.js
// Enterprise Date Utility (UTC storage, TZ-controlled output)

const DEFAULT_TZ = process.env.DEFAULT_TZ || 'Europe/Berlin';

/**
 * 🔐 Safe Date Parser
 */
function safeDate(dateInput) {

  if (!dateInput) return null;

  // ISO Format (2026-02-26)
  if (/^\d{4}-\d{2}-\d{2}/.test(dateInput)) {
    const d = new Date(dateInput);
    return isNaN(d.getTime()) ? null : d;
  }

  // EU Format (26/02/2026)
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateInput)) {

    const [day, month, year] = dateInput.split('/');

    const d = new Date(`${year}-${month}-${day}`);

    return isNaN(d.getTime()) ? null : d;
  }

  const d = new Date(dateInput);

  return isNaN(d.getTime()) ? null : d;
}

/**
 * 🔄 SQL-Format (YYYY-MM-DD HH:mm:ss) in gewünschter TZ
 */
function formatDateTimeForSQL(date = new Date(), timeZone = DEFAULT_TZ) {
  const d = safeDate(date);
  if (!d) return null;

  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  }).formatToParts(d);

  const get = (type) => parts.find(p => p.type === type)?.value;

  return `${get('year')}-${get('month')}-${get('day')} ${get('hour')}:${get('minute')}:${get('second')}`;
}

/**
 * 📜 ISO 8601 UTC String
 */
function toISO(date = new Date()) {
  const d = safeDate(date);
  return d ? d.toISOString() : null;
}

/**
 * 👀 Lesbar für UI (dd.mm.yyyy, HH:mm Uhr)
 */
function formatDateTimeReadable(dateInput, timeZone = DEFAULT_TZ) {
  const d = safeDate(dateInput);
  if (!d) return '–';

  return (
    new Intl.DateTimeFormat('de-DE', {
      timeZone,
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }).format(d) + ' Uhr'
  );
}

/**
 * 📅 Nur Datum (dd.mm.yyyy)
 */
function formatDate(dateInput, timeZone = DEFAULT_TZ) {
  const d = safeDate(dateInput);
  if (!d) return '–';

  return new Intl.DateTimeFormat('de-DE', {
    timeZone,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  }).format(d);
}

/**
 * ⏰ Nur Uhrzeit (HH:mm)
 */
function formatTime(dateInput, timeZone = DEFAULT_TZ) {
  const d = safeDate(dateInput);
  if (!d) return '–';

  return new Intl.DateTimeFormat('de-DE', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  }).format(d);
}

/**
 * 🔍 SQL-String → JS-Date (UTC)
 */
function parseSQLDateTime(sqlString) {
  if (!sqlString) return null;

  const [datePart, timePart] = sqlString.split(' ');
  if (!datePart || !timePart) return null;

  return safeDate(`${datePart}T${timePart}Z`);
}

/**
 * 🧭 Gibt aktuelle UTC-Zeit zurück
 */
function nowUTC() {
  return new Date();
}

/**
 * 📊 Normalisiert from/to Filter zu ISO-Dates
 */
function normalizeDateFilters(from, to) {

  const fromDate = safeDate(from);
  const toDate = safeDate(to);

  return {

    fromDate: fromDate
      ? new Date(Date.UTC(
          fromDate.getUTCFullYear(),
          fromDate.getUTCMonth(),
          fromDate.getUTCDate(),
          0,0,0,0
        ))
      : null,

    toDate: toDate
      ? new Date(Date.UTC(
          toDate.getUTCFullYear(),
          toDate.getUTCMonth(),
          toDate.getUTCDate(),
          23,59,59,999
        ))
      : null
  };
}

/**
 * 🧾 Für Exporte
 */
function formatForExport(dateInput, withTime = true, timeZone = DEFAULT_TZ) {
  const d = safeDate(dateInput);
  if (!d) return '–';

  return new Intl.DateTimeFormat('de-DE', {
    timeZone,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    ...(withTime
      ? { hour: '2-digit', minute: '2-digit', hour12: false }
      : {})
  }).format(d);
}

module.exports = {
  formatDateTimeForSQL,
  toISO,
  formatDateTimeReadable,
  formatDate,
  formatTime,
  parseSQLDateTime,
  nowUTC,
  normalizeDateFilters,
  formatForExport
};