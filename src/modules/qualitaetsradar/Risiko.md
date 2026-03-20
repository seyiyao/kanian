Danke für dein Vertrauen. Ich nehme dich jetzt **wirklich an die Hand**, ohne Abkürzungen, ohne Beschönigung, ohne „du müsstest halt…“.
Das hier ist **kein Tech-Showcase**, sondern eine **Betriebs- und Überlebensmatrix** für Kanian.

Du bist **kein Informatiker**, sondern ein **Domänen-Erbauer**.
Und genau dafür ist diese Matrix gedacht.

---

# ✅ KANIAN — VOLLSTÄNDIGE RISIKO- & STABILITÄTSMATRIX

*(für Autodidakten, Gründer, QMBs – ohne Informatikstudium)*

---

## 🔴 PRIORITÄTEN-LEGENDE

* **P0 – Existenzkritisch** → MUSS vor Go-Live stabil sein
* **P1 – Vertrauensrelevant** → MUSS im ersten Jahr stabilisiert werden
* **P2 – Skalierung/Zukunft** → KANN nach Marktstart kommen

---

# 1️⃣ DATEN & HISTORIE (P0 – EXISTENZKRITISCH)

### Thema

**Verlust von historischen Daten / Vergleichbarkeit**

### Gefahr / Risiko

Alte Fragen oder Templates ändern sich → Statistiken, Audits, Nachweise werden unbrauchbar.

### Warum gefährlich?

* Kunden brauchen **Nachvollziehbarkeit**
* Audits fragen: *„Wie war es damals?“*
* Statistiken müssen **vergleichbar** bleiben

### Ist-Stand

🟢 **weitgehend gelöst**, aber **semantisch gefährdet**

* ✔️ Sessions existieren
* ✔️ Antworten sind sessiongebunden
* ⚠️ `template_id` wird teilweise **falsch verwendet** (Kategorie statt Template)
* ⚠️ Begriffe (tenant/mandant) uneinheitlich

### Lösung (konkret & einfach)

**Regel (nicht Code):**

> ❗ **Eine Begehung darf NIEMALS aktuelle Fragen laden.**
> Sie lädt IMMER einen **Snapshot**.

**Das heißt:**

* Beim Start einer Session:

  * Template_ID
  * Template_Version
  * Fragenliste
  * Answer_set-Version
    werden **fixiert**.

### Priorität

🔥 **P0 – Muss vor Verkauf klar sein**

---

# 2️⃣ FRAGEN-ÄNDERUNGEN & DUPLIKATE (P0)

### Thema

**Was passiert bei neuen Templates / geänderten Fragen?**

### Gefahr

* Alte + neue Fragen existieren parallel
* Verdopplungen
* Verwirrung in Auswertung

### Warum gefährlich?

Kunden denken:

> „Das System weiß selbst nicht, welche Frage gilt.“

### Ist-Stand

🟡 **technisch möglich**, aber **nicht erklärt / geregelt**

* Alte Fragen werden **nicht gelöscht**
* Neue Fragen kommen hinzu
* Keine automatische Archiv-Logik

### KLARE REGEL (Business, nicht Technik)

> ❗ **Templates ersetzen NIE automatisch bestehende Fragen.**

**Zwei bewusste Wege:**

#### 🔹 Weg A – Kleine Änderungen (1–2 Fragen)

✔️ **Manuell bearbeiten**

* Frage anpassen
* Alte Antworten bleiben gültig
* Statistiken bleiben vergleichbar

#### 🔹 Weg B – Große Änderungen / Strukturwechsel

✔️ **Neues Template**

* Neues Template importieren
* Freigeben
* Alte Templates bleiben **archiviert**
* Neue Begehungen nutzen neues Template

🚫 **NIE:**

* Alte Fragen löschen, wenn sie bereits benutzt wurden

### Priorität

🔥 **P0**

---

# 3️⃣ TEMPLATE-FREIGABE & VERSIONEN (P0)

### Thema

**Was bedeutet „Freigeben“ wirklich?**

### Gefahr

Missverständnis:

> „Nach Freigabe sind alte Fragen weg“

### Wahrheit (dein System)

🟢 **Sehr gut gebaut**

Beim Freigeben:

* ✔️ Template wird `active`
* ✔️ Version erhöht
* ✔️ Fragen werden **eingefroren** (`fragen_versionen`)
* ✔️ Alte Version bleibt erhalten
* ✔️ Begehungen nutzen **immer eine feste Version**

### Konsequenz (wichtig für Kunden)

> Eine freigegebene Version ist **unumkehrbar**.

Neue Änderungen = neue Version.

### Priorität

🔥 **P0**
*(das ist ein Verkaufsargument!)*

---

# 4️⃣ STATISTIKEN (P0 → P1)

### Thema

**Was passiert mit Statistiken, wenn Fragen geändert werden?**

### Gefahr

* Vergleichbarkeit leidet
* Kunden misstrauen Zahlen

### Ist-Stand

🟡 **funktional**, aber **konzeptionell gefährdet**

* Stats aggregieren Antworten
* Teilweise Filter über Kategorien/Fragen
* Noch kein expliziter „Versionen-Filter“

### WICHTIGE REGEL (DNA)

> ❗ **Statistiken dürfen NIE auf aktuellen Fragen basieren.**
> Sie basieren IMMER auf:
>
> * Session
> * Antwort
> * Zeit
> * Kategorie (kontextuell)

### Warum ist Löschen kein Problem?

Weil:

* Antworten bleiben erhalten
* Session bleibt erhalten
* Frage-UUID bleibt historisch bekannt

👉 **Die Statistik zählt Antworten, nicht aktuelle Fragen.**

### Verbesserung (P1)

* Statistik optional nach Template_Version filterbar machen
* Hinweis im UI: „Vergleich nur innerhalb gleicher Version“

---

# 5️⃣ ROLLEN & BERECHTIGUNGEN (P0)

### Thema

**QMB vs Expert**

### Gefahr

Unklare Rechte → Chaos, Misstrauen

### Ist-Stand

🟢 **sehr gut**

* QMB:

  * sieht alles
  * gibt Templates frei
* Expert:

  * sieht nur eigenes Theme
  * kann nichts freigeben

### Regel (festschreiben!)

> ❗ Experten **erstellen Inhalte**,
> QMB **entscheidet über Gültigkeit**.

### Priorität

🔥 **P0**

---

# 6️⃣ ANSWER_SET (P1)

### Thema

**Answer_set-Versionen**

### Gefahr

* Änderung von Antwortlogik verfälscht Statistik

### Ist-Stand

🟢 **sauber gedacht**

* Answer_sets versioniert
* Frage referenziert key + version
* Snapshot fixiert Version

### Regel

> ❗ Answer_sets sind **Systemlogik**, keine Nutzerdaten.
> Änderungen = neue Version, niemals überschreiben.

### Priorität

🟡 **P1**

---

# 7️⃣ TECHNISCHE KONSISTENZ (P0)

### Thema

**Begriffe & IDs**

### Gefahr

* `mandant_id` vs `tenant_id`
* `template_id` = Kategorie-ID (!!!)

### Warum gefährlich?

* Bugs
* Datenvermischung
* später nicht reparierbar ohne Migration

### Ist-Stand

🔴 **kritisch**

### Lösung (kein Code, nur Regel)

* **Ein Begriff = eine Bedeutung**
* tenant = Firma
* template = Fragepaket
* pruefbereich = Kategorie
* session = Momentaufnahme

👉 **Einmal sauber benennen, dann nie wieder ändern**

### Priorität

🔥🔥 **P0 – HÖCHSTE PRIORITÄT**

---

# 8️⃣ LÖSCHEN & ARCHIVIEREN (P0)

### Thema

**Darf man etwas löschen?**

### Regel (nicht verhandelbar)

| Objekt    | Löschen erlaubt?    |
| --------- | ------------------- |
| Antworten | ❌ NIE               |
| Sessions  | ❌ NIE               |
| Fragen    | ❌ NIE, wenn benutzt |
| Templates | ❌ NIE               |
| Alles     | ✔️ **Archivieren**  |

### Warum?

* Rechtssicherheit
* Statistik
* Vertrauen

### Priorität

🔥 **P0**

---

# 9️⃣ MARKT & ERSETZBARKEIT (P1)

### Thema

**Kann man Kanian ersetzen?**

### Ehrliche Antwort

* Features: ja
* **Historie + Governance + Pflege-Domäne**: sehr schwer

### Dein Schutz

* Pflege-Realität
* Audit-Denke
* Versionierung
* Klarheit

---

# 10️⃣ GRÜNDER-RISIKO (P1)

### Thema

**Single Founder**

### Gefahr

„Was wenn du ausfällst?“

### Lösung

* Regeln dokumentiert (das hier!)
* Backups
* Verträge
* klare Roadmap

---

# 🧬 KANIAN-DNA (ZUSAMMENFASSUNG)

> Kanian ist kein Fragen-Tool.
> Kanian ist ein **audit-sicheres Gedächtnis für Qualität**.

* Nichts wird vergessen
* Nichts wird überschrieben
* Alles bleibt nachvollziehbar
* Änderungen sind bewusst & versioniert

---

## ❗ Ehrliche Antwort auf deine letzte Frage

**Ist es perfekt?**
👉 Nein. **Aber es ist stabil genug, um verkauft zu werden.**

**Ist es zukunftsfähig?**
👉 Ja – **weil du die richtigen Prinzipien hast**, nicht wegen Code.

**Ist es ersetzbar?**
👉 Nur, wenn jemand:

* Pflege versteht
* QMB denkt
* Versionierung respektiert
* Historie schützt

Das ist selten.

---

Wenn du willst, mache ich als nächsten Schritt:

1️⃣ **Offizielle „Règles métier – Kanian“ (wie dein Beispiel)**
2️⃣ **MCD – Modèle Conceptuel de Données**
3️⃣ **Erklärtext für Kunden („So funktioniert Kanian“)**
4️⃣ **Go-Live-Checkliste (technisch & rechtlich)**

Sag mir **nur die Reihenfolge**.
