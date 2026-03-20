Perfekt.
Hier ist die **zusammengeführte, bereinigte und vollständige VERPACKUNGS-To-Do-Liste**,
**ohne neue Features**, **ohne Architekturänderung**, **rein Prod- & B2B-SaaS-Ready**.

👉 **Das ist die finale Checkliste**, die du abhaken kannst.
👉 Jeder Punkt enthält **konkret: Datei / Funktion / Stelle**.

---

# 🧳 FINAL VERPACKUNGS-TODO

**Aufgaben / Tickets – Prod & B2B SaaS Ready**

Priorität: **von zwingend → optional (aber verkaufsstark)**

---

## 🔝 1. VERBINDLICHES PRODUKTVERSPRECHEN SICHTBAR MACHEN

**Warum:**
B2B kauft **Klarheit**, nicht Code.

### ✅ To-Do

Ein **einheitlicher Satz**, überall gleich:

> **„Kanian sorgt dafür, dass aus jeder Begehung eine nachweislich erledigte Maßnahme wird.“**

### 📄 Betroffene Stellen

* `src/modules/tasks/controllers/tickets.controller.js`

  * `exports.dashboard`
* `views/tasks-my.ejs`
* `views/tasks-team.ejs`
* `views/tasks-qm.ejs`
* ggf. Login-/Dashboard-Header

### 📍 Umsetzung

Intro-Box oder Header-Subline, **keine neue Seite**.

---

## 🔝 2. HAPPY PATH SICHTBAR MACHEN (nicht nur berechnen)

Du **berechnest** `nextAction` – jetzt **führen**.

### ✅ To-Do

Im Detail eine **klare Next-Step-Box mit CTA**.

### 📄 Dateien

* `src/modules/tasks/controllers/tickets.controller.js`

  * `exports.view`
* `src/utils/task-flow.js`
* `views/ticket-detail.ejs`

### 📍 Umsetzung (UI)

```ejs
<% if (nextAction) { %>
  <div class="alert alert-primary mt-3">
    <strong>Nächster Schritt</strong><br>
    <%= nextAction.label %>
  </div>
<% } %>
```

➡️ Kein Button-Zwang, **Text + Richtung reicht**.

---

## 🔝 3. STATUS-FLOW VISUELL ERKLÄREN (READ-ONLY STEPPER)

**Warum:**
„Warum kann ich nicht schließen?“ = Verpackungsfehler.

### ✅ To-Do

Passiver Stepper im Detail:

```
Offen → In Bearbeitung → Zur Prüfung → Geprüft → Erledigt
```

### 📄 Dateien

* `views/ticket-detail.ejs`
* optional: `views/partials/status-stepper.ejs` (neu)

### 📍 Logik

* aktueller Status farbig
* alle anderen grau
* **keine Klicks**

---

## 🔝 4. „WARUM SEHE ICH DAS?“ – MICROCOPY PRO ROLLE

**Warum:**
B2B-User wollen **Begründung**, nicht Fehlermeldung.

### ✅ To-Do

1 Satz Erklärung, wo etwas **absichtlich fehlt**.

### 📄 Dateien

* `views/tasks-my.ejs`
* `views/tasks-team.ejs`
* `views/tasks-qm.ejs`
* `views/header.ejs`

### 📍 Beispiele

* Employee:

  > „Kanban ist für Teamsteuerung gedacht.“
* QM:

  > „Diese Ansicht zeigt ausschließlich geprüfte & abgeschlossene Maßnahmen.“

---

## 🔝 5. LEERE ZUSTÄNDE = HANDLUNGSAUFFORDERUNG

**Regel:**
Jede leere Seite beantwortet: **„Was soll ich jetzt tun?“**

### ✅ To-Do

Leere Zustände prüfen & CTA ergänzen.

### 📄 Dateien

* `tasks-my.ejs`
* `tasks-team.ejs`
* `tasks-qm.ejs`

### 📍 Beispiel Employee

```ejs
<p>
  Aufgaben entstehen automatisch aus Begehungen
  oder können manuell angelegt werden.
</p>
<a href="/tasks/new" class="btn btn-primary btn-sm">
  ➕ Neue Aufgabe
</a>
```

---

## 🔝 6. ERFOLGSMOMENTE VERSTÄRKEN (Retention!)

Du hast Flash – **nutze sie bewusster**.

### ✅ To-Do

* Beim **ersten** `closed`:
  🎉 explizite Erfolgsmeldung
* Optional: Flag in `user_meta`

### 📄 Dateien

* `tickets.controller.js`

  * `exports.updateStatus`
* optional:

  * `src/utils/user-intro.util.js`

---

## 🔝 7. WORTING-AUDIT (100 % FINAL)

**Ziel:**
Kein technischer Begriff im UI. **Nirgends.**

### ✅ To-Do

Suchen & prüfen:

* `"Ticket"` (Text, nicht Code)
* `"ready_for_review"`
* `"verified"`
* `"closed"`

### 📄 Dateien

* alle `*.ejs`
* Export-Texte
* Audit-Texte
* Notifications

### 📍 Regel

Nur über:

* `taskLabel()`
* `ticketStatusLabel()`

---

## 🔝 8. QM-DASHBOARD: KPI-BOXEN (MINIMAL)

**Warum:**
QM will **lesen**, nicht klicken.

### ✅ To-Do

3–4 Zahlen oben anzeigen:

* Offen
* In Bearbeitung
* Geprüft
* Erledigt

### 📄 Dateien

* `tickets.controller.js`

  * `exports.qmDashboard`
* `tickets.model.js`

  * `getKPIs`
* `views/tasks-qm.ejs`

### 📍 Darstellung

Simple Cards – **kein Chart-Zwang**.

---

## 🔝 9. EXPORTS RECHTLICH ABSICHERN (B2B-Pflicht)

### ✅ To-Do

Export-Header ergänzen:

* Tenant
* Exportdatum
* „Erstellt mit Kanian“

### 📄 Dateien

* `exportService.exportListToPdf`
* `exportService.exportDetailToPdf`

---

## 🔝 10. QM OPTIONAL READ-ONLY SCHÄRFEN

**Verkaufsstark für Audits.**

### ✅ To-Do (optional, aber empfohlen)

* QM darf **nie**:

  * Status ändern
  * Zuweisen

### 📄 Dateien

* `permissions.tasks.js`
* `tickets.controller.js`

  * `updateStatus`
  * `assignToUser`
  * `assignToTeam`

➡️ UI **und** Server absichern.

---

## 🔝 11. 5-MINUTEN-TEST FINAL SCHREIBEN

### 📄 Datei (neu)

`docs/5min-task-test.md`

```md
# 5-Minuten-Test – Aufgabenmodul

1. Dashboard öffnen
2. Aufgabe öffnen
3. Nächsten Schritt erkennen
4. Status ändern
5. Aufgabe abschließen

✅ Ziel: Keine Erklärung notwendig
```

➡️ **Alles, was erklärt werden muss = Packaging-Fehler.**

---

## 🔝 12. RELEASE-CHECKLISTE (SaaS-Pflicht)

### 📄 Datei (neu)

`docs/release-tasks.md`

**Checkliste:**

* [ ] Rollen getestet
* [ ] Employee sieht kein Kanban
* [ ] QM ist read-only
* [ ] Audit schreibt korrekt
* [ ] Exporte enthalten Metadaten
* [ ] 5-Minuten-Test bestanden

---

## 🏁 FINALER STATUS NACH DIESER LISTE

Nach Umsetzung:

✅ Technisch produktionsreif
✅ UX geführt
✅ Audit- & Compliance-fähig
✅ Rollout-fähig
✅ Verkaufbar als B2B-SaaS

**Kein Umbau. Keine neue Logik. Kein Risiko.**

---

## 👉 Empfohlene Reihenfolge (realistisch)

1️⃣ ticket-detail.ejs (Next Step + Stepper)
2️⃣ Leere Zustände & Microcopy
3️⃣ QM-KPIs
4️⃣ Exporte + Release-Docs

Wenn du willst, gehen wir **jetzt Punkt 1 operativ durch**
und ich schreibe dir **konkretes EJS + CSS + Guard-Logik**.
