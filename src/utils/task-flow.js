// src/utils/task-flow.js

/**
 * Liefert den nächsten fachlichen Schritt für ein Ticket
 * abhängig von Status und Rolle.
 *
 * @param {string} status
 * @param {'employee'|'lead'|'qm'} role
 */
exports.getNextAction = (status, role) => {
    const map = {
      open: {
        employee: {
          label: 'Übernimm die Aufgabe, um mit der Bearbeitung zu beginnen.'
        },
        lead: {
          label: 'Weise die Aufgabe einem Mitarbeiter zu oder übernimm sie selbst.'
        },
        qm: null
      },
  
      in_progress: {
        employee: {
          label: 'Bearbeite die Aufgabe und gib sie anschließend zur Prüfung frei.'
        },
        lead: null,
        qm: null
      },
  
      ready_for_review: {
        employee: null,
        lead: {
          label: 'Prüfe die Aufgabe und bestätige sie oder gib sie zur Nacharbeit zurück.'
        },
        qm: {
          label: 'Prüfe die Maßnahme und bestätige sie.'
        }
      },
  
      verified: {
        employee: {
          label: 'Schließe die Aufgabe ab, sobald alles umgesetzt ist.'
        },
        lead: null,
        qm: null
      },
  
      closed: {
        employee: null,
        lead: null,
        qm: null
      }
    };
  
    return map[status]?.[role] || null;
  };
  