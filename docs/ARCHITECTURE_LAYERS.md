
# KANIAN – Architektur Ebenenmodell

Version: 1.1
Status: Verbindlich
Gültig ab: sofort

---

# 🧭 Grundprinzip

KANIAN basiert auf einem **3-Ebenen-Modell**.

Diese Ebenen sind keine UI-Entscheidung,
sondern fachliche Zustandsdefinitionen.

> UI ist Darstellung.
> Services sind Verhalten.
> Domain ist Wahrheit.

---

# 🟦 EBENE 1 – Cockpit

## Definition

Ebene 1 ist das zentrale Steuerungs-Cockpit.

Sie zeigt ausschließlich aggregierte Zustände.

Kein Arbeiten.
Kein Bearbeiten.
Keine Statusänderungen.

---

## Erlaubt

* KPI
* Aggregierte Statistiken
* Risikohinweise
* Überblick über Operativ + Governance
* Navigation in Ebene 2

---

## Verboten

* Ticket erstellen
* Status ändern
* Maßnahme freigeben
* Objekt bearbeiten
* Direktzugriff auf Detailaktionen

---

## Technische Regel

Route:

```
/dashboard
```

Controller darf nur:

* SELECT
* Aggregations-Queries
* Keine Side-Effects

Dashboard ist strikt Read-Only.

---

# 🟩 EBENE 2 – Arbeitswelt

## Definition

Ebene 2 ist der fachliche Arbeitsraum einer Engine.

Hier findet aktive Arbeit statt.

---

## Engines

### 📌 Task Engine (Operativ)

* Meine Aufgaben
* Team-Aufgaben
* Kanban
* Review-Flow
* Archiv

Route-Basis:

```
/tasks
```

---

### 📋 Governance Engine (Begehungen)

* Templates
* Sessions
* Vorschläge
* Freigaben
* Statistik

Route-Basis:

```
/begehungen
```

---

## Erlaubt

* Status ändern (nur über Service-Logik)
* Filter
* Listen
* Kanban
* Freigaben
* Erstellen von Objekten

---

## Nicht erlaubt

* Plattformweite KPI-Steuerung
* Core-Systemänderungen
* Direkte SQL-Statusmanipulation

---

# 🟥 EBENE 3 – Objekt-Ebene

## Definition

Ebene 3 ist ein einzelnes fachliches Objekt.

Beispiele:

* Ticket
* Maßnahme
* Begehungssession
* Antwortdatensatz

---

## Regeln

* Vollständiger Audit-Eintrag bei jeder Aktion
* Statusübergänge nur über zentrale Service-Logik
* Keine Statusänderung per direktem SQL
* Historie ist verpflichtend
* Soft Delete statt physischem Löschen
* Fachliche Identität darf nicht manipuliert werden

---

## Soft-Delete-Prinzip

Fachliche Entitäten dürfen nicht physisch gelöscht werden.

Beispiel:

* `begehungen_fragen` besitzt einen BEFORE DELETE Trigger.
* DELETE ist technisch blockiert.

Erlaubt ist ausschließlich:

```
aktiv = false
```

---

## Business-Identity-Prinzip

Fachliche Identität ist technisch abgesichert (z. B. canonical_hash).

Mehrfach aktive Identitäten sind nicht zulässig.

Strukturelle Änderungen erfordern:

* Neue UUID
* Versionierung
* Audit-Eintrag

---

## Ticket-als-Wahrheit-Prinzip

Operativer Status wird ausschließlich aus:

```
tickets.status
```

abgeleitet.

Maßnahmen besitzen keinen eigenständigen operativen Status.

Eine Maßnahme ohne Ticket ist strukturell ungültig.

---

## Beispiel

Verboten:

```sql
UPDATE tickets SET status = 'closed';
```

Erlaubt:

```
ticketStatusService.updateStatus(...)
```

---

# 🔐 Globale Architekturregeln

## 1. Login-Regel

Alle Nutzer landen auf:

```
/dashboard
```

Nie direkt auf:

```
/tasks
/begehungen
```

---

## 2. Dual-Core-Regel

KANIAN besteht aus zwei Engines:

* Operativ (Tasks)
* Governance (Begehungen)

Beide sind isoliert.

Governance darf Tickets erzeugen.
Operativ darf keine Begehungen erzeugen.

---

## 3. Auditpflicht

Jede fachliche Aktion schreibt Audit:

* Statuswechsel
* Freigabe
* Zuweisung
* Verwerfen
* Verknüpfen
* Deaktivierung
* Strukturänderung

Ohne Audit → Aktion ungültig.

---

## 4. Statusvalidierung

Statuswechsel sind zentral validiert:

* Rollenprüfung
* Transition-Validierung
* Kommentarpflicht (wenn erforderlich)

Keine UI darf Status direkt setzen.

---

## 5. Dashboard ist Read-Only

Dashboard-Funktionen:

* getTaskSummary()
* getBegehungenSummary()
* getRiskSummary()

Nur SELECT.
Keine Updates.

---

# 🏗 Architektur-Skizze

KANIAN Plattform
│
├── 📌 Task Engine (operativ)
│ ├── persönliche Aufgaben
│ ├── Team-Aufgaben
│ ├── Review-Flow
│ └── Audit-Log
│
└── 📋 Begehungen (Governance)
├── Templates
├── Sessions
├── Antworten
├── Maßnahmen-Vorschläge
└── Ticket-Erzeugung

---

# 🧠 Leitprinzip

UI zeigt.
Services entscheiden.
Domain definiert Wahrheit.

Diese Datei ist verbindlich für alle zukünftigen Erweiterungen.

---

# 📋 Spezialisierungsregel – Kanban (Enterprise Fixierung)

Status: Verbindlich
Bezug: Ebene 2 – Task Engine

---

## 1. Einordnung im Ebenenmodell

Kanban gehört zur:

🟩 EBENE 2 – Arbeitswelt
Engine: Task Engine

Kanban ist ein Visualisierungsinstrument innerhalb der operativen Engine.

---

## 2. Architekturelle Klarstellung

Kanban ist:

* Workflow-Visualisierung
* Team-Transparenz-Board
* Engpass-Erkennungswerkzeug
* Status-Übersicht

Kanban ist nicht:

* Governance-Interface
* Status-Entscheidungsinstanz
* Freigabe-Interface
* Audit-Entry-Point

---

## 3. Statusänderungsregel (Verbindlich)

Statusänderungen dürfen ausschließlich in Ebene 3 erfolgen.

Erlaubter Ort:

```
/tasks/:id
```

Nicht erlaubt:

* Drag & Drop im Kanban
* Status-Dropdown im Board
* Direkte Status-API-Calls aus kanban.js
* Optimistic UI Mutation

Begründung:

Statuswechsel sind Governance-relevante Domain-Operationen.

Gemäß Ebenenmodell gilt:

UI zeigt.
Service entscheidet.
Domain validiert.

---

## 4. Datenzugriffsregel

Kanban darf ausschließlich lesen.

Erlaubt:

* SELECT auf Self-Tickets
* SELECT auf Team-Tickets
* Realtime-Event-Darstellung

Verboten:

* INSERT
* UPDATE
* DELETE
* Status-Mutation
* Zuweisungsänderung

---

## 5. Rollenregel

Rolle `employee` hat keinen Zugriff auf Kanban.

Begründung:

Mitarbeitende arbeiten ausschließlich über:

```
/tasks/my
```

Kanban ist Team-Steuerungsinstrument.

---

## 6. Verantwortungsreinheit

Kanban zeigt ausschließlich:

* Eigene Tickets (assignee_id = user)
* Tickets der Teams des Users

Keine globale Tenant-Ansicht.
Keine fremden Teams.
Keine Archiv-Tickets.

---

## 7. Audit-Schutz

Da Kanban keine Statusänderung erlaubt:

* Kein Audit-Bypass möglich
* Keine unbewusste Mutation
* Keine Schatten-Transition

Statusänderungen sind ausschließlich über zentrale Service-Logik erlaubt.

---

## 8. Architekturelle Konsequenz

KANBAN = Visualisierungsebene innerhalb der Task Engine
DETAIL = Entscheidungs- und Domain-Ebene

Diese Trennung ist Teil der Plattform-Architektur.

Änderungen bedürfen einer Versionsanhebung dieses Dokuments.

---

Fertig.
Strukturell konsistent mit:

* Soft Delete Enforcement
* canonical_hash
* Unique Constraint
* Ticket-Wahrheit
* Audit Policy 1.1
* Governance 2.1

Keine funktionale Änderung.
