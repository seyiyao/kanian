# 📄 Neue Datei

Speichern unter:

```
C:\projects\kanian\docs\governance\KANBAN_GOVERNANCE_1.0.md
```

---

# 🔒 Inhalt (Copy-Paste sicher)

```md
# 🔒 KANIAN – KANBAN GOVERNANCE 1.0

Status: Verbindlich  
Gültig ab: Version 1.0  
Geltungsbereich: Tasks-Modul  
Klassifikation: Governance / Workflow-Sicherheit  

---

# 1. Grundprinzip

Das Kanban-Board ist eine reine Workflow-Visualisierung.

Es dient:

- der Teamsteuerung
- der Engpass-Erkennung
- der Status-Transparenz
- der operativen Übersicht

Das Kanban-Board ist kein Governance-Interface.

---

# 2. Statusänderungen

## 2.1 Verbot im Kanban

Statusänderungen dürfen NICHT im Kanban erfolgen.

Insbesondere verboten:

- Drag & Drop Statuswechsel
- Status-Dropdowns im Board
- Direkte API-Calls aus dem Kanban
- Optimistic UI Updates mit Statusmutation

Begründung:

Statuswechsel sind Governance-relevant und müssen bewusst erfolgen.

---

## 2.2 Erlaubter Weg

Statusänderungen erfolgen ausschließlich über:

`/tasks/:id` (Detailansicht)

Dort gelten:

- Rollenprüfung
- Status-Flow-Prüfung
- Audit-Logging
- optionale Kommentarpflicht
- Business-Regeln (z.B. Verifikation)

---

# 3. Zugriff auf Kanban

Kanban ist ein Team-Steuerungsinstrument.

## 3.1 Kein Zugriff für Mitarbeitende

Rolle `employee` darf kein Kanban sehen.

Begründung:
Mitarbeitende arbeiten über „My Tasks“.

---

## 3.2 Sichtbare Tickets

Kanban zeigt ausschließlich:

- Eigene Tickets (assignee_id = user)
- Tickets der Teams des Users

Nicht erlaubt:

- Globale Tenant-Sicht
- Archivierte Tickets
- Fremde Teams ohne Mitgliedschaft

---

# 4. Architektur-Regel

Kanban darf:

- Daten lesen
- Realtime-Updates anzeigen
- Detail-Modale öffnen

Kanban darf NICHT:

- Status verändern
- Zuweisungen ändern
- Governance-Aktionen ausführen
- Daten schreiben

---

# 5. Technische Absicherung

- Keine Status-POST-Calls im kanban.js
- Keine Drag-&-Drop-Mutation
- Status-API wird ausschließlich vom Detail-Controller verwendet
- Statusänderung ist serverseitig abgesichert

---

# 6. Revisionssicherheit

Diese Regel stellt sicher:

- klare Verantwortungszuordnung
- Auditierbarkeit von Statuswechseln
- ISO-konforme Prozessführung
- Schutz vor unbewussten Workflow-Veränderungen

---

# 7. Änderungsregel

Änderungen an dieser Governance dürfen nur erfolgen bei:

- strukturellem Workflow-Redesign
- dokumentierter Architekturentscheidung
- Versionsanhebung dieses Dokuments

Spontane UX-Erweiterungen sind nicht zulässig.

---

# 8. Kurzform (Executive Summary)

Kanban = Visualisierung  
Detailansicht = Entscheidung  

Statuswechsel sind Governance-Aktionen.
Kanban ist kein Governance-Tool.
```

---

# 🏛 Warum das Enterprise ist

Diese Doku:

* verhindert spätere „lass uns schnell Drag & Drop einbauen“-Aktionen
* schützt deine Audit-Struktur
* schützt deine Status-Historie
* ist ISO-argumentierbar
* ist verkaufbar („Workflow Governance Design“)