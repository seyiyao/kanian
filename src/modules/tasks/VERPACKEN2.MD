Sehr gern. Auf Basis deiner Analyse und mit Fokus auf **Produktionsreife & B2B-Tauglichkeit** (Klarheit, Wartbarkeit, Audit, Rollenkonsistenz) hier der **optimierte, vollständige To-Do-Plan nur fürs Ticket-/Aufgabenmodul** – inkl. **betroffener Dateien/Funktionen**.

> Ziel: *Aus starkem System wird ein führbares B2B-Produkt – ohne Backend neu zu bauen.*

---

# 🗂️ **Produktions-To-Do: Ticket → Aufgabe/Maßnahme**

Priorisiert von **Produkt-Fundament → UX-Führung → Reduktion → Adoption → Betrieb**.

---

## 🔝 **1. Rollen-Ziele verbindlich festschreiben**

🎯 **Warum (B2B):** Alle weiteren UX- & Feature-Entscheidungen brauchen klare Zielbilder pro Rolle.

**Ziele:**

* Employee → *Aufgaben erledigen*
* Lead → *Team steuern*
* QM → *Nachweis & Überblick*

🛠️ **Aktion:**

* Produkt-Definition dokumentieren.
* Kurz in Code kommentieren, damit sie nicht verloren geht.

**📄 Dateien:**

* `docs/tickets-roles.md` *(neu)*
* oder Kommentar in
  `src/modules/tasks/controllers/task.controller.js`

---

## 🔝 **2. Rollenbasierte Einstiegsrouten & Dashboards**

🎯 **Warum:** Jede Rolle landet sofort in *ihrer* Welt.

🛠️ **Aktion:**

* `/tasks/dashboard` wird reiner Router.
* Eigene Views pro Rolle.

**📄 Controller:**

* `task.controller.js`

  * Funktion: `getDashboard(req, res)`

```js
const role = resolveTargetRole(req.session.tenantUser);
if (role === 'employee') return res.redirect('/tasks/my');
if (role === 'lead') return res.redirect('/tasks/team');
if (role === 'qm') return res.redirect('/tasks/qm');
```

**📄 Views:**

* `views/tasks-my.ejs` → Employee
* `views/tasks-team.ejs` → Lead
* `views/tasks-qm.ejs` *(neu)* → QM

**📄 Routes:**

* `tasks.routes.js` → `/tasks/qm`

---

## 🔝 **3. Happy Path im Aufgaben-Detail sichtbar machen**

🎯 **Warum:** Nutzer müssen wissen *was jetzt?* – nicht nur *was ist*.

🛠️ **Aktion:**

* Stepper + „Nächster Schritt“-CTA im Detail.
* Controller berechnet nächsten Status.

**📄 View:**

* `views/ticket-detail.ejs`

**📄 Controller:**

* `task.controller.js`

  * Funktion: `getTaskById`

➕ ergänzt:

```js
task.nextAction = getNextAction(task.status, targetRole);
```

**📄 Helper:**

* `src/utils/task-flow.js` *(neu)*

  * `getNextAction(status, role)`

---

## 🔝 **4. Einheitliches Wording: Ticket → Aufgabe/Maßnahme**

🎯 **Warum:** B2B-Nutzer denken in Fachsprache, nicht in Tech-Begriffen.

🛠️ **Aktion:**

* Zentrale Label-Helper.
* Alle UI-Texte darüber laufen lassen.

**📄 Helper:**

* `src/utils/label-helper.js`

```js
exports.taskLabel = role => role === 'qm' ? 'Maßnahme' : 'Aufgabe';
```

**📄 Betroffene Views:**

* `tasks-*.ejs`
* `ticket-detail.ejs`
* `header.ejs`
* Flash-/Toast-Ausgaben

---

## 🔝 **5. Status-Labels überall nutzerfreundlich**

🎯 **Warum:** Keine internen Codes im UI → Vertrauen & Verständlichkeit.

🛠️ **Aktion:**

* Status-Mapping zentralisieren.

**📄 Helper:**

* `label-helper.js`

```js
exports.statusLabel = s => ({
  open: 'Offen',
  in_progress: 'In Bearbeitung',
  ready_for_review: 'Zur Prüfung',
  verified: 'Geprüft',
  closed: 'Erledigt'
}[s] || s);
```

**📄 Nutzen in:**

* `ticket-detail.ejs`
* Kanban
* Listen
* Flash-Messages in `task.controller.js`

---

## 🔝 **6. Mitarbeiter-UI radikal entschlacken**

🎯 **Warum:** Akzeptanz im operativen Alltag = minimaler Ballast.

🛠️ **Aktion:**

* Für `employee` ausblenden:

  * Kanban
  * Exporte
  * Archiv
  * KPIs
  * Teamfilter

**📄 Views:**

* `header.ejs`
* `tasks-list.ejs`
* `tasks-kanban.ejs`

```ejs
<% if (targetRole !== 'employee') { %>
  <!-- erweiterte Funktionen -->
<% } %>
```

---

## 🔝 **7. Rollenbasierte leere Zustände**

🎯 **Warum:** Leere Seiten müssen Sinn & nächsten Schritt erklären.

🛠️ **Aktion:**

* Texte je Rolle variieren.

**📄 Views:**

* `tasks-my.ejs`
* `tasks-team.ejs`
* `tasks-qm.ejs`

```ejs
<% if (!tasks.length) { %>
  <% if (targetRole === 'employee') { %>
    <p>Dir sind noch keine Aufgaben zugewiesen …</p>
  <% } %>
  <% if (targetRole === 'lead') { %>
    <p>Dein Team hat aktuell keine offenen Aufgaben …</p>
  <% } %>
  <% if (targetRole === 'qm') { %>
    <p>Noch keine geprüften Maßnahmen vorhanden …</p>
  <% } %>
<% } %>
```

---

## 🔝 **8. Mini-Onboarding für erste Nutzung**

🎯 **Warum:** Senkt Einstiegshürde bei neuen Kunden & Rollouts.

🛠️ **Aktion:**

* Einmalige Info-Box pro Rolle.
* Flag in User-Meta speichern.

**📄 Views:**

* `tasks-my.ejs`
* `tasks-team.ejs`

**📄 Controller:**

* `user.controller.js` oder `task.controller.js`

  * Funktion: `markTasksIntroSeen(userId)`

---

## 🔝 **9. Erste-Erfolge & Feedback**

🎯 **Warum:** Motivation + Signal „So nutzt man das System“.

🛠️ **Aktion:**

* Beim ersten `closed`:

  * Toast/Banner.

**📄 Controller:**

* `task.controller.js`

  * Funktion: `updateStatus`

```js
if (newStatus === 'closed') {
  req.flash('success', '🎉 Aufgabe erfolgreich erledigt!');
}
```

Optional: Zähler in User-Meta.

---

## 🔝 **10. Rollen-Dashboard für QM produktiv machen**

🎯 **Warum:** QM braucht Nachweis, nicht Operativlast.

🛠️ **Aktion:**

* View nur für:

  * verified / closed
  * KPIs
  * Export
  * Heatmap

**📄 View:**

* `tasks-qm.ejs` *(neu)*

**📄 Controller:**

* `task.controller.js`

  * Funktion: `getQmTasks()`

---

## 🔝 **11. Audit & Historie klar sichtbar machen**

🎯 **Warum (B2B):** Nachvollziehbarkeit ist Kaufargument.

🛠️ **Aktion:**

* In Detail:

  * Status-Historie
  * Wer / wann / Kommentar

**📄 View:**

* `ticket-detail.ejs`

**📄 Model/Service:**

* `task.model.js`

  * `getTaskHistory(taskId)`

---

## 🔝 **12. Rechte & Aktionen pro Rolle hart absichern**

🎯 **Warum:** B2B = Vertrauen durch Konsistenz, nicht nur UI-Hide.

🛠️ **Aktion:**

* Controller-Guards je Aktion.

**📄 Datei:**

* `task.controller.js`

**Funktionen prüfen:**

* `updateStatus`
* `assignTask`
* `overrideTask`
* `exportTasks`

➡️ Immer: `if (!can(role, action)) return 403`

**📄 Helper:**

* `src/utils/permissions.js`

---

## 🔝 **13. 5-Minuten-Produktions-Test definieren**

🎯 **Warum:** Letzter Reality-Check vor Go-Live.

🛠️ **Aktion:**

* Testskript definieren & dokumentieren.

**📄 Datei:**

* `docs/5min-task-test.md` *(neu)*

**Inhalt:**

1. Aufgabe anlegen
2. Öffnen
3. Status ändern
4. Kommentar
5. Erledigen

👉 Ziel: *Ohne Erklärung verständlich?*

---

## 🔝 **14. Technische Hygiene vor Go-Live**

🎯 **Warum:** Wartbarkeit im Betrieb.

🛠️ **Aktion:**

* Konsistenz prüfen:

  * Alle Labels über Helper
  * Keine Hardcodes mehr
  * Logs bei Statuswechsel

**📄 Dateien:**

* `task.controller.js`
* `label-helper.js`
* `task.model.js`

---

# 🏁 **Ergebnis nach diesem Plan**

Nach Umsetzung hast du:

✅ Rollen-geführte UX
✅ Klaren Happy Path
✅ Fachliches Wording
✅ Reduzierte Mitarbeiter-Sicht
✅ QM-Nachweisfähigkeit
✅ Onboarding & Motivation
✅ Audit & Rechte sauber
✅ Testbarkeit für Rollout

➡️ **Ein echtes B2B-fähiges Aufgaben-/Maßnahmenmodul.**

---

Wenn du willst, gehen wir jetzt operativ rein und starten mit:

👉 **Schritt 3: Happy Path im Detail**
und bauen ihn konkret für deine `ticket-detail.ejs` + Controller.
