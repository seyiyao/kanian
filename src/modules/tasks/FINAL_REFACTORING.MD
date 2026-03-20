Perfekt.
Dann mache ich jetzt **genau das**, was du verlangst – **nicht mehr, nicht weniger**:

👉 **Den Plan vollständig aktualisieren, 1:1, konsistent, mit allen Klarstellungen eingearbeitet**
👉 **ohne neue Architektur**, **ohne Überentwicklung**, **ohne implizite Grauzonen**
👉 **so, dass du ihn wie ein Arbeitsdokument verwenden kannst**

Ich schreibe ihn so, dass du ihn **ausdrucken / ablegen / danach arbeiten** kannst.

---

# 🧭 Refactor-Plan TASKS / TICKETS

**Version: final · stabil · audit-sicher**

> Umbau **ohne Funktionsänderung**,
> **ohne SaaS-Risiko**,
> **phasenweise**,
> **rückbaubar zu jedem Zeitpunkt**

---

## 🧠 Leitprinzipien (NICHT VERHANDELBAR)

Diese Regeln gelten **vor**, **während** und **nach** dem Umbau.

### 1️⃣ Eine Datei = eine Verantwortung

* kein „nur kurz“
* keine Mischzuständigkeiten
* lieber **klar** als „clever“

---

### 2️⃣ Verhalten bleibt identisch

**„Keine Codeänderung“ bedeutet:**

* gleiche Inputs
* gleiche Outputs
* gleiche Redirects
* gleiche Errors
* gleiche Audits
* gleiche Nebenwirkungen

👉 **Struktur ändert sich – Verhalten nicht.**

---

### 3️⃣ Klare Rollen der Layer

#### Controller = Orchestrator

* kennt `req` / `res`
* validiert Input
* ruft Services oder Models
* rendert Views oder redirectet
* **keine Fachentscheidungen**

---

#### Service = koordinierte Fachlogik

* orchestriert Workflows
* ruft Models
* schreibt Audit / History
* triggert Notifications
* **kennt KEIN `req`, KEIN `res`, KEINE Session**

❌ verboten:

```js
service.doSomething(req, res)
```

✅ erlaubt:

```js
service.doSomething({ ticketId, userId, tenantId })
```

---

#### Regeln = pure Logik (ohne Seiteneffekte)

* keine DB
* kein Audit
* kein Notification
* keine Zeitabhängigkeit
* pure Funktionen + Daten

---

#### Model = Datenzugriff

* SQL / Prisma / Query Builder
* **1 Model = 1 fachlicher Zugriffstyp**
* mehrere Queries pro Datei erlaubt
* keine Businesslogik

---

### 4️⃣ Services sind kein Selbstzweck

* **Read-only darf direkt Model nutzen**, wenn:

  * keine Statuslogik
  * keine Rollenentscheidung
  * keine Seiteneffekte

👉 Wir refactoren **pragmatisch**, nicht dogmatisch.

---

## 🎯 Zielbild nach dem Umbau

```txt
src/modules/tasks/
│
├── controllers/
│   ├── dashboard/
│   │   ├── dashboard.controller.js
│   │   ├── teamDashboard.controller.js
│   │   └── qmDashboard.controller.js
│   │
│   ├── tickets/
│   │   ├── createTicket.controller.js
│   │   ├── viewTicket.controller.js
│   │   ├── updateStatus.controller.js
│   │   ├── addComment.controller.js
│   │   │
│   │   ├── assign/
│   │   │   ├── assignToUser.controller.js
│   │   │   ├── assignToTeam.controller.js
│   │   │   └── takeTicket.controller.js
│   │   │
│   │   ├── archive/
│   │   │   ├── archive.controller.js
│   │   │   └── unarchive.controller.js
│   │   │
│   │   └── export/
│   │       ├── exportList.controller.js
│   │       └── exportDetail.controller.js
│
├── services/
│   └── ticket/
│       ├── ticket.create.service.js
│       ├── ticket.comment.service.js
│       ├── ticket.assignment.service.js
│       ├── ticket.status.service.js
│       ├── ticket.audit.service.js
│       ├── ticket.notification.service.js
│       └── ticket.flow.rules.js   ← PURE
│
├── models/
│   └── ticket/
│       ├── ticket.read.model.js
│       ├── ticket.create.model.js
│       ├── ticket.update.model.js
│       ├── ticket.comment.model.js
│       └── ticket.history.model.js
│
├── constants/
│   ├── ticket-status.js   ✅ bleibt
│   └── ticket-flow.js     🆕 (reine Daten)
│
└── routes/
    └── tickets.routes.js  ✅ bleibt
```

---

## 🧱 Ist-Problem (Ausgangspunkt)

`tickets.controller.js` ist aktuell:

* ≈ 2.000+ Zeilen
* mischt:

  * Routing
  * Fachlogik
  * Statusregeln
  * Permission-Entscheide
  * Audit
  * Notification
* schwer testbar
* hohes Änderungsrisiko

👉 **Genau das wird behoben – ohne Verhalten zu ändern.**

---

## 🛡️ Phase 0 – Sicherheitsnetz (PFLICHT)

**Aktionen**

* `tickets.controller.js` **unangetastet lassen**
* Git-Branch: `refactor/tickets-split`
* manuelles Durchklicken der wichtigsten Flows

**Warum**

* jederzeitiger Rollback
* Null Risiko
* saubere Vergleichsbasis

---

## 🟢 Phase 1 – Dashboards trennen (0 Risiko)

### Betroffene Funktionen

* `dashboard`
* `teamDashboard`
* `qmDashboard`

### Aktion

* jede Funktion → eigene Datei:

  ```
  controllers/dashboard/*.controller.js
  ```
* `tickets.controller.js` delegiert nur weiter

```js
module.exports.dashboard =
  require('./dashboard/dashboard.controller');
```

### Warum

* read-only
* keine Statuslogik
* perfekter Einstieg

---

## 🟢 Phase 2 – Lesen trennen (Read-Only)

### Betroffene Funktionen

* `list`
* `listMy`
* `listArchive`
* `view`
* `kanban`
* `search`
* `searchAdvanced`

### Regeln

* Controller darf **direkt Models nutzen**, wenn:

  * keine Fachentscheidung
  * kein Status
  * keine Seiteneffekte

### Aktion

* pro Funktion **eine Controller-Datei**
* Models bleiben unverändert
* kein künstlicher Service-Zwang

### Warum

* nur SELECTs
* extrem geringes Risiko
* sichtbarer Fortschritt

---

## 🟡 Phase 3 – Schreiben ohne Status

### Betroffene Funktionen

* `createWithUpload`
* `addComment`

### Aktion

* Fachlogik nach:

  ```
  services/ticket/ticket.create.service.js
  services/ticket/ticket.comment.service.js
  ```
* Controller:

  * validiert
  * ruft Service
  * redirectet

### Warum

* kein Statusflow
* Transaktionen bleiben identisch

---

## 🟠 Phase 4 – Assignment isolieren

### Betroffene Funktionen

* `assignToUser`
* `assignToTeam`
* `takeTicket`

### Aktion

* gemeinsamer Service:

  ```
  ticket.assignment.service.js
  ```
* Permissions bleiben exakt gleich
* Controller extrem dünn

### Warum

* hohe Wiederverwendung
* klare Zuständigkeit

---

## 🔴 Phase 5 – Statuslogik entkoppeln (kritisch)

### Betroffene Funktion

* `updateStatus`

### Aufteilung

#### `ticket.flow.rules.js`

* erlaubte Übergänge
* Validierung
* pure Funktionen
* keine Seiteneffekte

#### `ticket.status.service.js`

* Transaktion
* Audit
* History
* Notification

#### Controller

* Input prüfen
* Service aufrufen
* redirect / response

### Warum

* Herzstück des Systems
* danach ist alles beherrschbar

---

## 🟢 Phase 6 – Export & Archiv

### Betroffene Funktionen

* `exportTickets`
* `exportTicketDetail`
* `archive`
* `unarchive`

### Aktion

* saubere Trennung nach `/export` und `/archive`

### Warum

* kein Einfluss auf Kernlogik
* idealer Abschluss

---

## ✅ Ergebnis nach Umsetzung

* Tickets so wartbar wie Begehungen
* Statusregeln lesbar & isoliert
* neue Features = neue Datei, nicht neue Monster
* Audit & Compliance stabil
* API / KI / Automationen später trivial

---

## 🎯 Startsignal

Dieser Plan ist jetzt:

* **vollständig**
* **präzisiert**
* **ohne Überentwicklung**
* **umsetzbar Schritt für Schritt**

👉 Sag mir jetzt **nur eines**:

**Starten wir mit**

* **Phase 1 – Dashboards splitten**
  oder
* **Phase 2 – Read-only Controller trennen**?

Dann gehen wir **Datei für Datei**, Copy-Paste-sicher, nichts kaputt machen.
