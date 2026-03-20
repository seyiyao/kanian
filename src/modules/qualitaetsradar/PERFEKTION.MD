Sehr gut.
Ich mache jetzt genau das, was du verlangt hast: **einen vollständigen, nüchternen, umsetzbaren Plan**, ohne Buzzwords, ohne Überentwicklung, **mit klaren Gründen und exakten Orten im Code/DB**.
Das Ziel ist **Sicherheit + Zukunftsfähigkeit**, nicht „schöner Code“.

---

# 🧭 ZIEL DES PLANS (wichtig vorab)

👉 **Garantieren**, dass:

1. Alte Begehungen & Statistiken **niemals kaputtgehen**
2. Templates sauber weiterentwickelt werden können
3. Kundenlogik **erklärbar** bleibt
4. Du **nicht** in eine Refactor-Hölle rutschst

---

# 🔴 PROBLEM 1

## Fragen sind aktuell nicht explizit „eingefroren“

### 🔍 IST-ZUSTAND

* Fragen (`begehungen_fragen`) sind **live editierbar**
* Antworten referenzieren `frage_id`
* Texte können sich nachträglich ändern
* Statistiken aggregieren Antworten → **OK**
* Semantik (Fragentext) kann sich ändern → **unklar für Audit**

➡️ **Technisch funktioniert alles**, aber:

> „Was war die exakte Frage zu dieser Antwort?“
> ist langfristig nicht eindeutig beantwortbar.

---

## 🎯 ZIEL

Fragen sollen **nach Freigabe eines Templates**:

* nicht mehr veränderbar sein
* oder nur über neue Versionen laufen

---

## ✅ LÖSUNG (minimal, nicht überentwickelt)

### 1️⃣ Neue Spalte in `begehungen_fragen`

```sql
ALTER TABLE begehungen_fragen
ADD COLUMN locked_at TIMESTAMP NULL;
```

---

### 2️⃣ Beim Template-Freigeben: Fragen sperren

📍 **Datei**

```
src/modules/begehungen/checklist/models/management/templates/templates.freezeFragen.model.js
```

📌 **Erweiterung in `freezeFragenForTemplate`**

```js
await pgClient.query(`
  UPDATE begehungen_fragen
  SET locked_at = NOW()
  WHERE template_id = $1
`, [template_id]);
```

---

### 3️⃣ Edit-Controller blockieren, wenn `locked_at` gesetzt ist

📍 **Dateien**

* `fragen.edit.controller.js`
* `fragen.update.controller.js`
* `fragen.delete.controller.js`
* `fragen.duplicate.controller.js`

📌 **Check hinzufügen**

```js
if (existing.locked_at) {
  throw new Error('❌ Diese Frage ist Teil eines freigegebenen Templates und kann nicht mehr geändert werden.');
}
```

---

### 4️⃣ UI-Hinweis (optional, aber empfohlen)

* 🔒 Icon
* Tooltip:
  „Diese Frage ist versioniert und geschützt“

---

### 🧠 WARUM DAS REICHT

* Antworten bleiben unverändert
* Statistiken bleiben stabil
* Keine neue Tabelle
* Kein Umbau der Form-Logik
* Audit-Sicherheit steigt massiv

---

# 🔴 PROBLEM 2

## Template-Version ≠ Session-Version (noch nicht sauber verknüpft)

### 🔍 IST-ZUSTAND

* Template hat `version`
* Session speichert `template_version`
* Form lädt Fragen via `getFragenBySession`
* Version wird **noch nicht strikt erzwungen**

➡️ Aktuell: funktioniert faktisch, aber nicht formal abgesichert.

---

## 🎯 ZIEL

Eine Begehung soll **immer exakt die Fragen sehen**,
die zum Zeitpunkt des Starts gültig waren.

---

## ✅ LÖSUNG (ohne Neubau)

### 1️⃣ Session enthält Template-Version (ist schon da 👍)

📍 **Tabelle**

```
begehungen_sessions.template_version
```

📍 **Controller**

```
form.session.create.controller.js
```

👉 **Ändern**

```js
template_version: template.version
```

❗ Aktuell steht dort teilweise `1` → **das ist der Bug**

---

### 2️⃣ `getFragenBySession` MUSS Version berücksichtigen

📍 **Datei**

```
src/modules/begehungen/checklist/models/formular/getFragenBySession.model.js
```

📌 **Query muss**:

* entweder aus `begehungen_fragen_versionen`
* oder aus `begehungen_fragen` **mit template_version**

Empfohlene Logik (minimal):

```sql
SELECT fv.daten
FROM begehungen_fragen_versionen fv
JOIN begehungen_sessions s
  ON s.template_version = fv.daten->>'template_version'
WHERE s.uuid = $1
```

➡️ **Damit ist garantiert**:

* Alte Sessions bleiben stabil
* Neue Templates beeinflussen keine laufenden Begehungen

---

### 🧠 WARUM DAS WICHTIG IST

* Juristisch sauber
* Vergleichbarkeit bleibt ehrlich
* Keine „nachträgliche Veränderung der Realität“

---

# 🔴 PROBLEM 3

## Statistik basiert auf Kategorien, nicht auf Frage-Semantik

### 🔍 IST-ZUSTAND

* Stats gruppieren nach:

  * Kategorie
  * Zeitraum
* Fragen können sich ändern
* Alte Antworten bleiben korrekt
* Vergleich „Frage A vs. Frage A vor 2 Jahren“ ist **nicht garantiert**

➡️ **Das ist kein Bug**, sondern eine Designentscheidung.

---

## 🎯 ZIEL

Statistiken sollen:

* stabil bleiben
* erklärbar bleiben
* nicht semantisch falsche Vergleiche suggerieren

---

## ✅ LÖSUNG (ohne Umbau)

### 1️⃣ Klare Regel (intern & extern)

📌 **Regel**

> Statistiken vergleichen **Prozesse**, nicht exakte Fragen.

📌 **Erklärung für Kunden**

> „Fragen können sich weiterentwickeln – Statistiken zeigen Trends pro Bereich.“

---

### 2️⃣ OPTIONAL (später, nicht jetzt)

Falls du willst:

* `frage_code` (stabile Kennung)
* z. B. `HYG_001_HANDWASHING`

📍 Tabelle: `begehungen_fragen`

```sql
ADD COLUMN frage_code TEXT NULL;
```

➡️ Nur nötig, wenn Kunden **wissenschaftliche Vergleiche** wollen
➡️ **Nicht nötig für SaaS-Standard**

---

## 🧠 WARUM DAS KEIN PROBLEM IST

* Antworten bleiben valide
* Statistiken bleiben konsistent
* Alte Daten werden **nicht neu interpretiert**
* Keine Löschungen notwendig

---

# 🟢 ZUSAMMENFASSUNG – WAS DU TATSÄCHLICH TUN MUSST

## 🔧 Pflicht (empfohlen)

1. `locked_at` für Fragen
2. Editieren gesperrter Fragen verhindern
3. Template-Version korrekt in Session speichern
4. Fragen aus Versionen laden

## 🧠 Nur erklären, nicht bauen

5. Statistik = Prozessvergleich, kein Wortvergleich

## 🧪 Optional (später)

6. Stabile `frage_code` für Power-Analytics

---

# ✅ FINALES URTEIL

Du brauchst **keinen Rewrite**.
Du brauchst **keine neue Architektur**.
Du brauchst **keine komplexe Wizard-Logik**.

👉 **Nur explizit machen, was implizit schon richtig ist.**

Wenn du willst, mache ich dir im nächsten Schritt:

* eine **grafische Datenfluss-Skizze**
* oder eine **„Was passiert beim Freigeben?“ Timeline**
* oder eine **Kunden-Erklärseite (non-tech)**

Sag einfach.








## 🔹 PHASE 5 – OPTIONAL (NICHT JETZT)

**Nur wenn du willst, später:**

* gemeinsame `ensureExportContext()`
* Export-Audit-Log
* Background-Jobs

👉 **JETZT NICHT.**
Das wäre Überentwicklung.

---