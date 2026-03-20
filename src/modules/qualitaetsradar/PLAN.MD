Perfekt. Dann machen wir es jetzt **klar, vollständig und umsetzbar** – als **Produkt-To-Do-Plan** für dein Modul **„Begehungen / Qualitätsradar“**, basierend auf der Analyse und deinen drei Leitplanken:

> ✅ Grundlogik nicht kaputt machen
> ✅ Rollenbasiert wie Tickets
> ✅ Nutzerfreundlich, keine Angst, kein Overengineering

Ich strukturiere das als **Phasen mit konkreten To-Dos**, in der Reihenfolge, wie du sie produktionsreif bauen solltest.

---

# 🧭 🏗️ PHASE 0 – Zielbild festzurren (1–2h Papierarbeit)

**Ziel:** Klarheit, bevor Code angefasst wird.

### ✅ To-Do 0.1 – Modulrollen festlegen

Definiere **nur für Begehungen**:

| Modulrolle     | Beschreibung                                     |
| -------------- | ------------------------------------------------ |
| 🧾 `qm`        | Owner, sieht & steuert alles                     |
| 🧑‍🔧 `expert` | Fachrollen (Hygiene, Datenschutz, Brandschutz …) |
| 👷 `employee`  | Teilnehmer an Befragungen                        |

➡️ Mapping zu bestehenden Rollen (QMB, Hygienebeauftragte etc.).

---

### ✅ To-Do 0.2 – Kern-Flow festschreiben

> **Vorlage → Session → Grouped → Maßnahme (Vorschlag) → Ticket (nach Freigabe)**

❗ Das ist der **Fixpunkt**. Alles andere darf sich ändern – das nicht.

---

### ✅ To-Do 0.3 – Governance-Regeln schriftlich festhalten

* Nur **active Vorlagen** dürfen genutzt werden
* Strukturänderungen nur über Vorlagen
* Fachrollen → Vorschlag
* QM → Freigabe
* Anonymität = Eigenschaft der Befragung, nicht der Person

➡️ Diese Regeln hängen später als Kommentare im Code.

---

# 🗂️ 🧱 PHASE A – Vorlagen & Versionierung (Pflicht für Prod)

**Ziel:** Dynamik behalten, aber steuerbar & auditfest.

---

### 🔝 To-Do A1 – Entity `begehung_templates` einführen

**Felder:**

* id (uuid)
* title
* category
* theme (hygiene, datenschutz …)
* owner_role (qm, hygiene …)
* status: `draft | active | archived`
* version (int)
* created_by
* approved_by
* approved_at
* created_at

---

### 🔝 To-Do A2 – QM-Freigabe-Workflow

**Logik:**

* Fachrolle darf: `draft` anlegen
* Nur QM darf:

  * bearbeiten
  * auf `active` setzen → **version++**
  * archivieren

➡️ Nur `active` Templates dürfen in Sessions verwendet werden.

---

### 🔝 To-Do A3 – Sessions an Version binden

Bei Start einer Begehung:

Session speichert:

* template_id
* template_version
* answers_snapshot (oder FK + Version)

➡️ Alte Sessions bleiben unverändert → **Audit-Sicherheit**.

---

# 👥 🔐 PHASE B – Rollen & Sichtbarkeit im Modul

**Ziel:** Jeder sieht nur, was er braucht.

---

### 🔝 To-Do B1 – Modulrolle pro User bestimmen

Helper:

```js
resolveInspectionRole(user) // → qm | expert | employee
```

Mapping:

* QMB, Leitung → qm
* Hygienebeauftragte etc. → expert (mit theme)
* Rest → employee

---

### 🔝 To-Do B2 – Sichtfilter einbauen

In Queries:

| Rolle    | Filter                               |
| -------- | ------------------------------------ |
| qm       | keine Filter (alles)                 |
| expert   | WHERE theme = user.theme             |
| employee | nur participations / eigene Sessions |

➡️ Für:

* Sessions
* Grouped
* Statistik
* Maßnahmen-Vorschläge

---

### 🔝 To-Do B3 – QM sieht immer alles

Unabhängig von Thema oder Owner.

➡️ Wichtig für Steuerung & Vertrauen.

---

# 👷 📝 PHASE C – Mitarbeitereinbindung & Anonymität

**Ziel:** Interne Befragung wie Google Forms – aber sicher & angstfrei.

---

### 🔝 To-Do C1 – Entity `begehung_participations`

**Felder:**

* id
* template_id
* target_role = 'employee'
* is_anonymous (bool)
* active_from
* active_to
* created_by
* status: `active | closed`

---

### 🔝 To-Do C2 – QM-Button „Befragung freigeben“

Im QM-UI bei einer Vorlage:

> 👥 **Mitarbeiterbefragung freigeben**

Dialog:

* Zeitraum
* 🔒 anonym ja/nein

→ erstellt participation.

---

### 🔝 To-Do C3 – Hinweis für Mitarbeiter

Auf Teilnahme-Seite:

Wenn anonym:

> 🛡️ *Diese Befragung wird anonym erfasst.
> Es werden keine personenbezogenen Daten gespeichert.*

➡️ Kein Umschalter für MA.

---

### 🔝 To-Do C4 – Dashboard/Notification für Mitarbeiter

Wenn active participation existiert:

* Auf Dashboard:

  > 📝 **Bitte Befragung ausfüllen**
* Nach Teilnahme:

  * verschwindet

---

### 🔝 To-Do C5 – Anonyme Speicherung erzwingen

Beim Submit:

```txt
if is_anonymous:
  user_id = null
  email = null
  ip = null
else:
  normal audit
```

➡️ Technisch garantiert, nicht nur UI.

---

# 🧑‍🔧 🎫 PHASE D – Fachrollen & Maßnahmen-Vorschläge

**Ziel:** Fachrollen produktiv, QM steuernd.

---

### 🔝 To-Do D1 – Status für Maßnahmen

Neue Status:

* `proposed`
* `approved`
* `rejected`

---

### 🔝 To-Do D2 – Fachrolle: „Maßnahme vorschlagen“

In Grouped:

Button:

> ➕ **Maßnahme vorschlagen**

Form:

* Beschreibung
* empfohlene Frist
* empfohlene Priorität
* Wunsch-Verantwortlicher

→ speichert Vorschlag.

---

### 🔝 To-Do D3 – QM: Vorschläge prüfen

QM-View:

> 📥 **X neue Maßnahmen-Vorschläge**

QM kann:

* ✏️ anpassen
* ✅ freigeben → Ticket wird erzeugt
* ❌ ablehnen

---

### 🔝 To-Do D4 – Ticket mit Herkunft versehen

Beim Erstellen:

* source = 'inspection'
* source_role = 'hygiene' | 'qm' …
* theme

➡️ Für Filter & Nachvollziehbarkeit.

---

# 🧭 🎨 PHASE E – Verpackung im UI (wie bei Tickets)

**Ziel:** Nutzen statt Technik zeigen.

---

### 🔝 To-Do E1 – Startseiten je Modulrolle

**QM-Dashboard:**

* ➕ Neue Begehung
* 📄 Vorlagen verwalten
* 📋 Vorschläge
* 📊 Statistik
* 👥 Befragungen

**Expert-Dashboard:**

* ➕ Neue Begehung (nur eigenes Thema)
* 📋 Mein Grouped
* 🎫 Meine Maßnahmen
* 📊 Meine Statistik

**Employee:**

* 📝 Aktive Befragungen
* sonst: nichts von Begehungen sichtbar

---

### 🔝 To-Do E2 – Menüs reduzieren

Header/Sidebar:

* employee → kein Begehungen-Menü, außer „Teilnehmen“
* expert → nur eigenes Thema
* qm → alles

➡️ Low Role = Low Komplexität.

---

### 🔝 To-Do E3 – Leere Zustände erklären

Beispiele:

**Expert:**

> „Noch keine Begehungen für dein Thema. Starte eine neue Kontrolle.“

**Employee:**

> „Aktuell keine Befragungen freigegeben.“

---

# 🛡️ 🧪 PHASE F – Audit & Sicherheit

**Ziel:** Prüffest.

---

### 🔝 To-Do F1 – Audit-Events ergänzen

Loggen:

* TEMPLATE_DRAFT_CREATED
* TEMPLATE_APPROVED
* PARTICIPATION_CREATED
* SESSION_SUBMITTED
* MEASURE_PROPOSED
* MEASURE_APPROVED / REJECTED

---

### 🔝 To-Do F2 – Audit bei Anonymität trennen

Audit speichert:

* participation_id
* aber ❌ keinen User

➡️ „Wer freigegeben hat“ ja,
„wer ausgefüllt hat“ nein.

---

# 🧪 🏁 PHASE G – Pilot & Akzeptanz

**Ziel:** Sicher in ersten Häusern.

---

### 🔝 To-Do G1 – MVP-Scope für Pilot

Für Start **zwingend**:

✅ Vorlagen + Freigabe
✅ Sessions an Version
✅ Fachrollen → Vorschläge
✅ QM → Freigabe → Ticket
✅ Mitarbeiterbefragung mit Anonymität
✅ Rollenbasierte Dashboards

❌ Kein:

* komplexer Editor
* keine Auto-Regeln
* keine KI

---

### 🔝 To-Do G2 – 3 Nutzer testen lassen

1. QMB: „Starte Begehung, gib Maßnahme frei“
2. Fachrolle: „Mach Hygiene-Begehung, schlage Maßnahme vor“
3. Mitarbeiter: „Fülle Befragung anonym aus“

Frage:

> „Hattest du irgendwo Angst, etwas falsch zu machen?“

---

# 🏁 🎯 Ergebnis, wenn du das umsetzt

Du hast dann ein Modul, das:

✅ dynamisch bleibt
✅ aber nicht entgleist
✅ auditfest ist
✅ rollenbasiert wie Tickets
✅ für Nutzer simpel wirkt
✅ und echten QM-Alltag abbildet

> **Technik verschwindet. Nutzen steht im Vordergrund.**

---

Wenn du willst, können wir als nächsten Schritt:

👉 aus diesem Plan eine **priorisierte Dev-Roadmap (Woche 1–4)** machen
oder
👉 mit **Phase A (Vorlagen)** ganz konkret anfangen: Tabellen + Minimal-API.
