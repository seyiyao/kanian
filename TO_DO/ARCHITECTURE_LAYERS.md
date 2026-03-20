Perfekt.
Jetzt bekommst du keinen Diskussions-Text mehr.

Du bekommst einen **verbindlichen, phasenbasierten Enterprise-Implementierungsplan** – vollständig konform zu:

* Architektur 4.0
* Dual-Core-Trennung
* Ticket-als-Wahrheit
* grouped-Determinismus
* Soft Delete
* Auditpflicht
* Keine doppelte Wahrheit
* SELECT-only Cockpit

Strukturiert als:

> Phase
> Ziel
> Aktion
> Ebene / Datei / Modul
> Architekturregel

---

# 🏛 KANIAN Governance Core 1.0 – Enterprise Implementierungsplan

Status: Verbindlich
Bezug: Architektur 4.0
Scope: Governance Monitor + Core Indicators
Domain-Logik: Unverändert

---

# 🔵 PHASE 0 – ARCHITEKTUR-FIXIERUNG

---

## 🎯 Ziel

Governance Monitor formal in Architektur integrieren – ohne Domain-Bruch.

---

## 🔧 Aktion

Ergänzung der Architektur um:

> Governance Monitor = analytische Projektion auf Ebene 1
> Keine Persistenz
> Keine Mutation
> Keine neue Wahrheit

---

## 📁 Datei

`docs/architecture/KANIAN_ARCHITECTURE_4.0.md`

Neuer Abschnitt:

`Governance Monitor Rule (SELECT-only Projection Layer)`

---

## 🏗 Ebene

EBENE 1 – Cockpit

---

## 🔐 Regel

Keine neue Tabelle
Keine materialisierte View
Keine KPI-Speicherung

---

# 🟦 PHASE 1 – KPI-DEFINITION (DOMAIN-NEUTRAL)

---

## 🎯 Ziel

13 Governance Core Indicators formal definieren.
Keine Interpretation im UI.

---

## 🔧 Aktion

Erstellung einer verbindlichen Spezifikation:

* KPI Name
* Datenquelle
* SQL-Basislogik
* Schwellenwert
* Ampelregel
* Berechnungsfrequenz (Runtime)

---

## 📁 Datei

`docs/governance/KANIAN_GOVERNANCE_CORE_1.0.md`

---

## 🏗 Ebene

EBENE 1 – Cockpit (Projektion)

---

## 🔐 Regel

KPI = Runtime Derived Indicator
Nicht persistent

---

# 🟩 PHASE 2 – QUERY-ENGINE AUFBAU

---

## 🎯 Ziel

Alle 13 KPIs als reine SELECT-Aggregationen implementieren.

---

## 🔧 Aktion

Erstellung eines dedizierten Read-Services:

`governanceMonitor.read.service.js`

Dieser Service:

* nutzt nur SELECT
* nutzt nur tenant-gefilterte Queries
* nutzt keine Mutation
* ruft keine Domain-Services auf

---

## 📁 Modul

`src/modules/governance-monitor/services/governanceMonitor.read.service.js`

---

## 🏗 Ebene

EBENE 1 – Cockpit

---

## 🔐 Regel

Keine Verwendung von:

* ticketStatusService
* massnahmen.write.model
* grouped-Persistenz

Nur:

tickets
begehungen_sessions
audit_log
grouped-SQL-Projektion

---

# 🟩 PHASE 3 – API-EXPOSITION (READ-ONLY)

---

## 🎯 Ziel

Governance Monitor über REST zugänglich machen – ohne Side-Effects.

---

## 🔧 Aktion

Controller implementieren:

`governanceMonitor.controller.js`

Erlaubt:

GET /dashboard/governance-core?from=&to=&pruefbereich=&team=

Verboten:

POST
PUT
DELETE

---

## 📁 Datei

`src/modules/governance-monitor/controllers/governanceMonitor.controller.js`

---

## 🏗 Ebene

EBENE 1

---

## 🔐 Regel

Controller darf ausschließlich:

* governanceMonitor.read.service verwenden
* keine Domain-Mutation aufrufen

---

# 🟨 PHASE 4 – AMPELLOGIK (RUNTIME)

---

## 🎯 Ziel

Ampelzustände deterministisch berechnen.

---

## 🔧 Aktion

Mapping-Funktion implementieren:

`mapKpiToSignal(value, thresholds)`

Keine Speicherung des Signals.
Ampel wird im Response berechnet.

---

## 📁 Datei

`src/modules/governance-monitor/utils/signalMapper.util.js`

---

## 🏗 Ebene

EBENE 1

---

## 🔐 Regel

Ampel darf niemals gespeichert werden.

---

# 🟧 PHASE 5 – DRILLDOWN-INTEGRATION

---

## 🎯 Ziel

Vom KPI in Ebene 2 springen können.

---

## 🔧 Aktion

Navigation:

* Überfällige Maßnahmen → `/tasks?filter=overdue`
* Offene Vorschläge → `/begehungen/grouped?filter=pending`
* Prüfbereich ohne Begehung → `/begehungen/sessions?filter=inactive`

Keine neue Logik.

Nur Filterweitergabe.

---

## 📁 Ebene

UI Routing Layer

---

## 🔐 Regel

Drilldown darf keine neue Domain-Operation auslösen.

---

# 🟪 PHASE 6 – PERFORMANCE-HÄRTUNG

---

## 🎯 Ziel

Enterprise-Skalierbarkeit sicherstellen.

---

## 🔧 Aktion

Indexierung prüfen:

tickets (mandant_id, status, sla_due_at, updated_at)
begehungen_sessions (mandant_id, created_at)
audit_log (mandant_id, created_at)

---

## 📁 Migration

`migrations/xxx_governance_indexes.sql`

---

## 🏗 Ebene

Datenbank

---

## 🔐 Regel

Keine Materialized Views.
Keine KPI-Cache-Tabelle.

---

# 🟥 PHASE 7 – AUDIT-KONSISTENZPRÜFUNG

---

## 🎯 Ziel

Sicherstellen, dass alle KPIs auditkonform sind.

---

## 🔧 Aktion

Audit-Validierung durchführen:

* Statuswechsel erzeugt Audit?
* Maßnahme-Freigabe erzeugt Audit?
* Zuweisung erzeugt Audit?

---

## 📁 Datei

`docs/audit/GOVERNANCE_MONITOR_AUDIT_ALIGNMENT.md`

---

## 🏗 Ebene

EBENE 3 – Objekt-Ebene

---

## 🔐 Regel

KPI darf nur lesen, was auditierbar ist.

---

# 🟫 PHASE 8 – EXECUTIVE VIEW (REDUKTION)

---

## 🎯 Ziel

5 KPI für Geschäftsführung bereitstellen.

---

## 🔧 Aktion

Erstellen eines reduzierten Endpoints:

GET /dashboard/executive-core

Nur:

* Überfälligkeitsquote
* Ø Bearbeitungsdauer
* Entscheidungsdauer
* Prüfbereich ohne Begehung
* Umsetzungsquote

---

## 📁 Datei

`governanceExecutive.read.service.js`

---

## 🏗 Ebene

EBENE 1

---

# 🟤 PHASE 9 – ENTERPRISE-DOKUMENTATION

---

## 🎯 Ziel

Verkaufstaugliche Governance-Dokumentation.

---

## 🔧 Aktion

Erstellung:

`docs/enterprise/KANIAN_GOVERNANCE_POSITIONING_1.0.md`

Enthält:

* Core Indicators
* Kaufargumente
* Abgrenzung zu Medifox
* Abgrenzung zu Jira
* Governance-Vorteil

---

# 🧠 WAS WIR NICHT TUN (WICHTIG)

❌ Keine neue Tabelle für KPIs
❌ Keine KPI-Status-Spalte
❌ Keine automatischen Eskalationen in Phase 1
❌ Kein Trigger durch Dashboard
❌ Kein erweitertes BI-System
❌ Keine Trendcluster

---

# 🏁 FINALER ZUSTAND

Nach Phase 1–9 besitzt KANIAN:

* deterministische Domain
* operative Eindeutigkeit
* analytische Führungsfähigkeit
* keine doppelte Wahrheit
* keine Architekturverletzung
* keine Performance-Falle
* klare Kaufargumente

Und du kannst sagen:

> „KANIAN zeigt, wo Verantwortung liegen bleibt.“

Nicht:

„KANIAN hat viele Diagramme.“

---

Wenn du willst, machen wir jetzt:

1️⃣ Governance Core 1.0 als vollständige MD-Spezifikation
2️⃣ Technische Umsetzungsreihenfolge für Entwickler
3️⃣ Enterprise-Pitch-Folie (Architektur + Governance in 1 Slide)

Was ist der nächste Schritt?
