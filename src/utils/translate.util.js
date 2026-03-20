const STATUS_LABELS = {
  open: 'Offen',
  in_progress: 'In Bearbeitung',
  ready_for_review: 'Zur Prüfung',
  verified: 'Verifiziert',
  closed: 'Abgeschlossen',
  cancelled: 'Storniert',
  archived: 'Archiviert'
};

// 🎯 Neue klare Funktion
function mapTicketStatus(status) {
  return STATUS_LABELS[status] || status;
}

// 🔁 BACKWARD COMPATIBILITY (WICHTIG!)
const mapStatus = mapTicketStatus;

const URGENCY_LABELS = {
  low: 'Niedrig',
  medium: 'Mittel',
  high: 'Hoch'
};

const ANSWER_LABELS = {
  YES: 'Ja',
  NO: 'Nein',
  PARTIAL: 'Teilweise',
  NA: 'Nicht zutreffend',

  '1': '1',
  '2': '2',
  '3': '3',
  '4': '4',
  '5': '5',
  '6': '6',
  '7': '7',
  '8': '8',
  '9': '9',
  '10': '10'
};

function mapUrgency(urgency) {
  return URGENCY_LABELS[urgency] || urgency;
}

function mapAnswer(answer) {
  if (!answer) return '—';

  if (Array.isArray(answer)) {
    return answer
      .map(a => {
        const key = String(a).toUpperCase();
        return ANSWER_LABELS[key] || a;
      })
      .join(', ');
  }

  const key = String(answer).toUpperCase();
  return ANSWER_LABELS[key] || answer;
}

module.exports = {
  mapTicketStatus, // neuer Name
  mapStatus,       // alter Name bleibt kompatibel
  mapUrgency,
  mapAnswer
};