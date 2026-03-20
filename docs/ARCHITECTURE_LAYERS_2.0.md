Perfekt.
Dann machen wir es richtig.

Nicht erweitern.
Nicht anflanschen.
Sondern:

👉 **KANIAN Enterprise Architecture 4.0 – vollständig ersetzt.**

Klar. Deterministisch. ISO-fähig. Verkaufstauglich.
Mit integrierter Governance-Monitor-Schicht.

---

# 🏛 KANIAN – Enterprise Architecture 4.0

Status: Verbindlich
Ersetzt: Version 3.0 vollständig
Gültig ab: sofort

---

# 🧭 I. SYSTEMPHILOSOPHIE

KANIAN ist eine deterministische Dual-Core-Plattform zur:

* operativen Maßnahmensteuerung
* strukturellen Qualitätsüberwachung
* Governance-Transparenz
* revisionssicheren Nachverfolgbarkeit

Grundsatz:

> UI zeigt.
> Services validieren.
> Domain erzwingt Integrität.
> Tickets sind operative Wahrheit.
> Governance ist analytische Projektion.

---

# 🧩 II. DUAL-CORE-ARCHITEKTUR

## 📌 Core A – Task Engine (Operativ)

Zweck: Umsetzung und Verantwortung

Beinhaltet:

* Tickets (einzige operative Wahrheit)
* Workflow
* SLA
* Statusvalidierung
* Zuweisung
* Review-Logik
* Audit

Operative Zustände existieren ausschließlich in:

`tickets.status`

Keine zweite Statusquelle erlaubt.

---

## 📋 Core B – Governance Engine (Strukturell)

Zweck: Erhebung, Bewertung, Entscheidungsgrundlage

Beinhaltet:

* Templates
* Fragen (Business Identity)
* AnswerSets
* Sessions (Snapshots)
* Antworten
* grouped (deterministische Projektion)
* Maßnahmen-Kontext
* Ticket-Erzeugung

Governance darf Tickets erzeugen.
Operativ darf keine Begehungen erzeugen.

Strikte Trennung.

---

# 🧱 III. EBENENMODELL

---

## 🟦 EBENE 1 – Governance Cockpit

Route: `/dashboard`

Funktion:

Reine analytische Projektion.

Erlaubt:

* KPI-Berechnung
* Aggregation
* Ampellogik
* Drilldown-Navigation

Verboten:

* Mutation
* Ticket-Erstellung
* Statusänderung
* Persistente KPI-Speicherung

Technische Regel:

SELECT only.
Keine Side-Effects.
Keine Derived State Speicherung.

---

## 🟩 EBENE 2 – Arbeitswelt

Route:

`/tasks`
`/begehungen`

Mutation ausschließlich über Service-Layer.

Keine direkte SQL-Domain-Mutation erlaubt.

---

## 🟥 EBENE 3 – Objekt-Ebene

Jede Entität unterliegt:

* Auditpflicht
* Soft Delete
* Tenant-Isolation
* Business Identity
* Snapshot-Invarianz

---

# 🔐 IV. DOMAIN-REGELN (UNVERHANDELBAR)

---

## 1️⃣ Ticket-als-Wahrheit-Prinzip

Operativer Status = ausschließlich `tickets.status`

Maßnahmen besitzen keinen Workflow.

grouped besitzt keinen Status.

Keine doppelte Wahrheit.

---

## 2️⃣ Business Identity

Fragen werden identifiziert über:

* mandant_id
* normalized(frage)
* answer_set_key
* answer_set_version
* pruefbereich_id

Absicherung über:

`canonical_hash`

UNIQUE WHERE aktiv = true

---

## 3️⃣ Snapshot-Invarianz

Session speichert:

* vollständige Fragekopie
* AnswerSet-Version
* Kontext

Änderungen an Templates wirken niemals rückwirkend.

---

## 4️⃣ Soft Delete Enforcement

Physisches Löschen verboten.

DELETE technisch blockiert.

Erlaubt:

`aktiv = false`

---

## 5️⃣ Auditpflicht

Jede fachliche Mutation erzeugt:

* Audit-Event
* Benutzer
* Timestamp
* Aktionstyp
* Kontext

Ohne Audit → Aktion ungültig.

---

# 🔄 V. GROUPED-REGEL

grouped ist:

* keine Tabelle
* keine persistente Wahrheit
* keine Statusinstanz

grouped ist:

> deterministische SQL-Projektion

Erscheint nur wenn:

* Antwort negativ
* kein aktives Ticket existiert
* kein Ignore-Eintrag existiert

grouped darf niemals materialisiert werden.

---

# 📊 VI. GOVERNANCE MONITOR (Integriert)

Governance Monitor ist Bestandteil von Ebene 1.

Er:

* speichert nichts
* erzeugt keine Wahrheit
* verändert keine Domain
* basiert ausschließlich auf Runtime-Berechnung

Er berechnet:

KANIAN Governance Core Indicators 1.0

Maximal 13 Kernindikatoren.

Nicht erweiterbar ohne Architekturprüfung.

---

## Governance Core 1.0 (Verbindlich)

### I. Prüfaktivität

* Prüfbereich ohne Begehung > X Tage
* Ø Zeit zwischen Begehungen
* Begehung mit > X % negativen Antworten

### II. Entscheidungsfähigkeit

* Vorschläge > 14 Tage ohne Entscheidung
* Ø Entscheidungsdauer
* Negative Antworten ohne Folgeaktivität

### III. Umsetzungskompetenz

* Überfällige Maßnahmen (%)
* Maßnahmen ohne Statusänderung > X Tage
* Ø Durchlaufzeit
* Review-Stau

### IV. Verantwortungskultur

* Maßnahmen pro Team
* Keine Aktivität > X Tage
* Umsetzungsquote

Ampellogik ist runtime-berechnet.

Keine Speicherung.

---

# 📋 VII. KANBAN-HÄRTUNG

Kanban gehört zur Task Engine.

Statusänderungen ausschließlich über:

`ticketStatusService.updateStatus()`

Board ist read-only.

Keine Drag-&-Drop-Mutation.

---

# 🔐 VIII. MANDANTENISOLIERUNG

Alle Tabellen:

`mandant_id NOT NULL`

Jede Query:

Tenant-Filter verpflichtend.

Kein Cross-Tenant-Zugriff.

---

# 🧠 IX. INTEGRITÄTSGARANTIEN

System garantiert:

* Keine impliziten Seiteneffekte
* Keine doppelte Wahrheit
* Keine versteckten Statusinstanzen
* Keine persistente KPI-Logik
* Keine Rückwirkung auf Snapshots
* Deterministische grouped-Berechnung

---

# 🏗 X. SYSTEMSTRUKTUR

KANIAN Plattform
│
├── Task Engine (Operativ)
│   ├── Tickets (Wahrheit)
│   ├── Workflow
│   ├── SLA
│   ├── Review
│   └── Audit
│
├── Governance Engine
│   ├── Templates
│   ├── Fragen (Business Identity)
│   ├── Sessions (Snapshot)
│   ├── Antworten
│   ├── grouped (Projektion)
│   └── Maßnahmen → Ticket
│
└── Governance Monitor (Cockpit)
├── Core Indicators
├── Ampel
└── Drilldown

---

# 🏁 ENTERPRISE-CHARAKTER

KANIAN ist:

* deterministisch
* revisionssicher
* auditierbar
* mandantenisoliert
* dual-core-separiert
* status-eindeutig
* governance-orientiert

Es existiert:

* eine operative Wahrheit
* eine fachliche Identität
* eine analytische Projektion

Keine Überlappung.

---

# 🔒 FINALER ZUSTAND

Architektur 4.0 ist:

* vollständig konsolidiert
* ISO-fähig strukturiert
* skalierbar
* wartbar
* erweiterbar ohne Regelbruch
* Enterprise-vermarktbar

---

Wenn du willst, machen wir als nächsten Schritt:

1️⃣ ISO 9001 / 27001 Mapping
2️⃣ Architektur-Readiness-Audit-Checkliste
3️⃣ Technische Implementierungs-Roadmap
4️⃣ Enterprise-Pitch-Architektur-Folie

Sag mir, wohin wir jetzt gehen.
