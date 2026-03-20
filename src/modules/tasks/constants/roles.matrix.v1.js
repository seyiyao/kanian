'use strict';

/**
 * =========================================================
 * 🔒 KANIAN TASK ROLE MATRIX – VERSION 1.0 (FROZEN)
 * =========================================================
 *
 * ❗ Dokumentationszweck
 * ❗ Keine Runtime-Logik
 * ❗ Keine automatische Auswertung
 * ❗ Keine Engine
 *
 * Diese Datei beschreibt den fachlichen Stand
 * der Rollen- und Zuständigkeitsdefinition
 * zum Zeitpunkt von Workflow-Version 1.0.
 *
 * =========================================================
 */

module.exports = Object.freeze({

  version: '1.0',
  workflow_version: 'KANIAN_TASK_FLOW_1.0',

  roles: {

    employee: {
      description: 'Operativer Bearbeiter',
      permissions: [
        'ticket.comment',
        'ticket.update_status (wenn assignee oder creator)',
        'ticket.take (bei Team-Task)',
        'ticket.export'
      ]
    },

    lead: {
      description: 'Teamleitung',
      permissions: [
        'ticket.assign',
        'ticket.update_status',
        'ticket.comment',
        'ticket.export',
        'tasks.governance.view'
      ]
    },

    qm: {
      description: 'Qualitätsmanagement',
      permissions: [
        'ticket.update_status (Verifizierung)',
        'ticket.comment',
        'ticket.export',
        'tasks.governance.view'
      ]
    },

    management: {
      description: 'Management / Leitungsebene',
      permissions: [
        'tasks.governance.view',
        'ticket.export'
      ]
    },

    superadmin: {
      description: 'Systemrolle (technisch)',
      permissions: [
        'ALL'
      ]
    }
  },

  principles: [

    'Workflow-Transitions werden IMMER durch ticket.flow.rules validiert.',
    'Rollenmatrix ersetzt nicht requirePermission.',
    'Domain-Permissions werden zusätzlich durch permissions.tasks.js abgesichert.',
    'Keine automatische Eskalations- oder Zeitlogik.',
    'Self-Task und Team-Task werden im Flow getrennt behandelt.',
    'Finale Status (verified, closed, archived) sind unveränderlich.'
  ]

});