Perfekt – dann setzen wir genau diesen Workflow um:

```
open → in_progress → ready_for_review → verified → closed
          ↑                     ↓
          └────── (zurück) ──────┘
```

Hier ist dein **kompletter TO-DO-Plan** mit allen Schritten und den betroffenen Dateien/Funktionen. So kannst du systematisch vorgehen. 🛠️

---

## 🧭 Phase 1: Fachliche Grundlage – Status & Regeln

### ✅ 1️⃣ Status-Liste erweitern

**Neu:** `ready_for_review`

📁 Betroffene Stellen:

* `utils/labels.util.js`
* `utils/label.helper.js`
* Alle Views mit Status-Arrays:

  * `tickets-kanban.ejs`
  * `ticket-preview.ejs`
  * `tickets-list.ejs`
  * `ticket-detail.ejs`
  * Filter & Export im Controller

🎯 ToDo:

* Status aufnehmen:

  ```js
  ready_for_review: { label: 'Bereit zur Prüfung', color: 'primary' }
  ```

---

### ✅ 2️⃣ Status-Flow-Regeln definieren (State Machine)

📁 Neu (empfohlen):

* `src/modules/tasks/utils/ticketStatusFlow.js`

🎯 ToDo:

* Erlaubte Übergänge definieren:

```js
module.exports = {
  open: ['in_progress', 'cancelled'],
  in_progress: ['ready_for_review', 'cancelled'],
  ready_for_review: ['verified', 'in_progress', 'cancelled'],
  verified: ['closed'],
  closed: [],
  cancelled: []
};
```

---

## 🧠 Phase 2: Backend – Controller absichern

### ✅ 3️⃣ `updateStatus` Logik erweitern

📁 Datei:

* `controllers/tickets.controller.js`

  * Funktion: `exports.updateStatus`

🎯 ToDo:

* Aktuellen Status laden ✔️ (hast du)
* Flow-Regeln prüfen (mit Helper)
* Rollen prüfen:

  * Bearbeiter
  * Ersteller
  * Leitung
* Neue Regeln:

  * Nur Bearbeiter → `ready_for_review`
  * Nur Ersteller/Leitung → `verified`
  * Nur Bearbeiter → `closed`
  * `ready_for_review → in_progress` nur mit Kommentar (optional)

➡️ Bestehende Checks ersetzen/erweitern:

```js
if (newStatus === 'verified' && ticket.created_by !== user_id && !isLead) ...
if (newStatus === 'closed' && ticket.status !== 'verified') ...
```

---

### ✅ 4️⃣ Kommentar-Pflicht beim Zurücksetzen

📁 Datei:

* `tickets.controller.js`

  * in `updateStatus`

🎯 ToDo:

* Wenn:

  ```js
  ticket.status === 'ready_for_review' && newStatus === 'in_progress'
  ```

  ➝ prüfen, dass `req.body.comment` existiert
* Kommentar mit `model.addComment` speichern

---

## 💾 Phase 3: Model / DB

### ✅ 5️⃣ DB erlaubt neuen Status

📁 DB:

* `tickets.status` ENUM oder TEXT

🎯 ToDo:

* Falls ENUM:

  ```sql
  ALTER TYPE ticket_status ADD VALUE 'ready_for_review';
  ```

---

### ✅ 6️⃣ Optional: verified-Metadaten

📁 DB:

* Tabelle `tickets`

🎯 ToDo:

```sql
ALTER TABLE tickets
ADD COLUMN verified_at TIMESTAMP,
ADD COLUMN verified_by UUID;
```

📁 Datei:

* `models/tickets.model.js`

  * Funktion: `updateStatus`

🎯 ToDo:

* Felder setzen, wenn Status = `verified`.

---

## 🔔 Phase 4: Notifications (LIVE)

### ✅ 7️⃣ Notifikation bei „Bereit zur Prüfung“

📁 Datei:

* `tickets.controller.js`

  * `updateStatus`

🎯 ToDo:

* Wenn `newStatus === 'ready_for_review'`
  ➝ 🔔 an `ticket.created_by`

---

### ✅ 8️⃣ Notifikation bei „verified“

🎯 ToDo:

* Wenn `newStatus === 'verified'`
  ➝ 🔔 an Bearbeiter / Team

---

### ✅ 9️⃣ Notifikation bei Rückgabe

🎯 ToDo:

* Wenn `ready_for_review → in_progress`
  ➝ 🔔 an Bearbeiter

---

### ✅ 🔟 Notifikation bei „closed“

🎯 ToDo:

* Wenn `newStatus === 'closed'`
  ➝ 🔔 an alle Beteiligten

---

## 🖥️ Phase 5: UI – Views anpassen

### ✅ 1️⃣1️⃣ Kanban-Spalten erweitern

📁 Datei:

* `views/tickets-kanban.ejs`

🎯 ToDo:

* Neue Spalte:

  ```js
  { key: 'ready_for_review', label: 'Bereit zur Prüfung' }
  ```
* Drag:

  * Erlauben: in_progress → ready_for_review
  * Verbieten: irgendwas → verified / closed per Drag

📍 JS:

* Blockiere Drag auf:

  * `verified`
  * `closed`

---

### ✅ 1️⃣2️⃣ Preview-Modal Status-Buttons

📁 Datei:

* `views/ticket-preview.ejs`

🎯 ToDo:

* Buttons anpassen:

  * Bearbeiter: `in_progress → ready_for_review`
  * Ersteller: `ready_for_review → verified`
  * Ersteller: `ready_for_review → in_progress` (Zurück)
  * Bearbeiter: `verified → closed`

➡️ Nach Rolle/Beziehung rendern.

---

### ✅ 1️⃣3️⃣ Detailansicht Buttons

📁 Datei:

* `views/ticket-detail.ejs`

🎯 ToDo:

* Buttons:

  * 🛠️ „Bereit zur Prüfung“ (Bearbeiter)
  * 🧐 „Geprüft (verified)“ (Ersteller/Leitung)
  * 🔁 „Zurück in Bearbeitung“ (Ersteller, mit Kommentar)
  * ✅ „Schließen“ (Bearbeiter, nur wenn verified)

---

### ✅ 1️⃣4️⃣ Status-Anzeige & Labels

📁 Dateien:

* `tickets-list.ejs`
* `ticket-detail.ejs`
* `tickets-dashboard.ejs`

🎯 ToDo:

* `ready_for_review` korrekt labeln & einfärben.

---

## 📊 Phase 6: Filter, Suche, Export

### ✅ 1️⃣5️⃣ Filter erweitern

📁 Datei:

* `tickets.controller.js`

  * `filter`
  * `exportTickets`

🎯 ToDo:

* `ready_for_review` erlauben:

  ```js
  const validStatuses = ['open','in_progress','ready_for_review','verified','closed'];
  ```

📁 Views:

* Filter-Dropdowns erweitern.

---

## 🔐 Phase 7: Sicherheit & Audit

### ✅ 1️⃣6️⃣ Audit-Texte anpassen

📁 Datei:

* `tickets.controller.js`

  * `updateStatus`

🎯 ToDo:

* Aussagekräftige Texte:

  * „Bereit zur Prüfung gesetzt“
  * „Maßnahme zurückgegeben“
  * „Maßnahme geprüft“
  * „Ticket geschlossen“

---

## 🧪 Phase 8: Tests & Feinschliff

### ✅ 1️⃣7️⃣ Testfälle manuell prüfen

🎯 ToDo:

* Neuer Ticket-Lifecycle:

  * open → in_progress → ready_for_review → verified → closed
* Rückgabe testen
* Rechte testen
* Drag & Mobile testen
* Notifications live prüfen (2 User)

---

## 🧾 Optional – nächste Ausbaustufe

(Später)

* 🧐 View: „Meine zu prüfenden Tickets“
* ⏱️ Reminder-Cron für ready_for_review
* 📊 KPI: Ø Zeit bis verified

---

## 🏁 Ergebnis

Nach Umsetzung hast du:

✔️ Klaren Praxis-Workflow
✔️ Vier-Augen-Prinzip
✔️ Live-Benachrichtigungen
✔️ Keine Ticket-Staus ohne Sichtbarkeit
✔️ Audit-sichere Historie
✔️ Kanban & Mobile kompatibel

---

Wenn du willst, können wir jetzt **Schritt für Schritt** starten –
z. B. mit:

👉 **Schritt 1: Status & Labels erweitern**
Ich kann dir dafür direkt den Code für `labels.util.js` und `label.helper.js` vorbereiten.
