

## 🧭 Phase 1 – Fokus & Einstieg (höchster Hebel)

🎯 Ziel: *Neuer Nutzer versteht in 5 Minuten: „Das ist für mich“.*

### ✅ 1. Zielrollen festlegen (Papierarbeit)

Definiere 3 Hauptrollen:

* 👷 Mitarbeiter
* 👨‍💼 Teamleitung
* 🧾 QM / Leitung

**To-Do:**

* Für jede Rolle aufschreiben:

  * Hauptziel im System
  * Top 3 Aktionen pro Tag
  * Was sie *nicht* sehen müssen

---

### ✅ 2. Rollenbasierte Start-Dashboards bauen

Jede Rolle bekommt **anderen Einstieg**.

**To-Do:**

* Mitarbeiter → „Meine Aufgaben“ + „Neue Aufgabe“
* Teamleitung → Team-Tickets + Verteilen + KPI
* QM → Begehungen + Grouped + Statistik

➡️ Alles andere: per Menü erreichbar, aber nicht prominent.

---

### ✅ 3. „Happy Path“ definieren & sichtbar machen

Der Standardflow:

> Neue Begehung → Grouped → Maßnahme → Ticket → Erledigt

**To-Do:**

* Oben im UI oder per Hinweis:

  * „Nächster Schritt:“ Button
* Leere Zustände mit Call-to-Action:

  * „Noch keine Begehung? Jetzt starten.“

---

### ✅ 4. Leere Zustände & Hilfetexte

Jeder Bereich, der leer ist, erklärt sich selbst.

**To-Do:**

* Texte für:

  * Keine Begehung
  * Kein Ticket
  * Keine Statistik
  * Kein Grouped

Beispiel:

> „Hier erscheinen automatisch alle kritischen Punkte aus Ihren Begehungen.“

---

## 🎁 Phase 2 – Sprache & Story (kein Code, viel Wirkung)

🎯 Ziel: *Nicht erklären müssen – sondern verstanden werden.*

### ✅ 5. Interne Begriffe → Nutzen-Wording

Mapping definieren:

| Intern          | UI / Story               |
| --------------- | ------------------------ |
| Grouped         | Automatische Mängelliste |
| Ticket          | Maßnahme / Aufgabe       |
| ready_to_review | Zur Prüfung              |
| verified        | Geprüft                  |
| Session         | Letzte Begehung          |
| completed       | Alle Begehungen          |

**To-Do:**

* UI-Texte sammeln
* Übersetzungstabelle festlegen
* Nach und nach ersetzen

---

### ✅ 6. Produkt-Story formulieren (1 Seite)

**To-Do:**
Schreibe eine interne „Wahrheit“:

> „Unsere App sorgt dafür, dass aus jeder Begehung echte, nachweislich erledigte Maßnahmen werden – ohne Lücken.“

Und 3 Nutzen:

* Transparenz
* Verbindlichkeit
* Nachweisbarkeit

➡️ Diese Story überall nutzen:

* Landingpage
* Onboarding
* Sales

---

## 🧑‍🏫 Phase 3 – Geführter Einstieg

🎯 Ziel: *User kommen ohne Schulung klar.*

### ✅ 7. Mini-Onboarding pro Rolle

Kein Tutorial-Marathon, sondern 3–4 Hinweise.

**To-Do:**

* Beim ersten Login:

  * „Das ist dein Dashboard.“
  * „Hier siehst du deine Aufgaben.“
  * „Hier startest du eine Begehung.“
* Optional überspringbar.

---

### ✅ 8. „Erste Erfolge“ sichtbar machen

Motivation:

**To-Do:**

* Nach erster Maßnahme:

  > 🎉 „Erste Maßnahme erstellt!“
* Nach erster Begehung:

  > „Ihre erste Begehung ist abgeschlossen.“

---

## ⚙️ Phase 4 – Komplexität verstecken

🎯 Ziel: *Prozess bleibt – UI wirkt einfacher.*

### ✅ 9. Statuslogik im Hintergrund halten

User sieht:

* In Prüfung
* Geprüft
* Erledigt

System setzt:

* ready_to_review
* verified
* closed

**To-Do:**

* UI Labels anpassen
* Status-Fortschritt visuell machen (Stepper)

---

### ✅ 10. Self-Ticket vereinfachen

Wenn Ersteller = Bearbeiter:

**To-Do:**

* Button „Erledigt“
* Intern trotzdem alle Stati setzen
* Keine Review-Schritte anzeigen

➡️ Regel: *Low Risk = Low Friction.*

---

### ✅ 11. Erweiterte Features „nach hinten“

Statistik, Export, KPI nicht entfernen – aber:

**To-Do:**

* Nicht im Hauptmenü für Mitarbeiter
* In QM-Sicht prominent
* Erst sichtbar, wenn Daten da sind

---

## 🧩 Phase 5 – Sichtbarkeit & Ordnung

🎯 Ziel: *System wirkt aufgeräumt, nicht wie ein Cockpit.*

### ✅ 12. Menü aufräumen nach Rolle

**To-Do:**

* Pro Rolle:

  * Max. 5 Hauptpunkte
* Rest:

  * Untermenüs
  * „Mehr…“

---

### ✅ 13. Quick Actions einführen

Oben immer sichtbar:

* ➕ Neue Begehung
* ➕ Neue Aufgabe

**To-Do:**

* Globaler + Button
* Kontextabhängig

---

## 🧪 Phase 6 – Test & Feinschliff

🎯 Ziel: *Echte Rückmeldung, nicht Bauchgefühl.*

### ✅ 14. 3–5 Testnutzer beobachten

**To-Do:**

* Aufgabe geben: „Leg eine Maßnahme an.“
* Still zuschauen:

  * Wo stocken sie?
  * Wo fragen sie?

➡️ Notieren, nicht erklären.

---

### ✅ 15. „5-Minuten-Test“

Kriterium:

> Kann jemand in 5 Minuten:

* verstehen, was das System ist?
* eine Aufgabe anlegen?
* den Nutzen erkennen?

Wenn nein → weiter verpacken.

---

## 🏁 Zusammenfassung – deine Verpackungs-To-Do-Liste

### 🔝 Zuerst:

1. Rollen definieren
2. Rollen-Dashboards bauen
3. Happy Path sichtbar machen
4. Wording vereinfachen
5. Self-Ticket vereinfachen

### 🔜 Dann:

6. Mini-Onboarding
7. Leere Zustände
8. Menü pro Rolle
9. Status verstecken
10. Quick Actions

### 🔁 Zum Schluss:

11. Testnutzer beobachten
12. Iterieren

---

## 💬 Klartext

> Du musst dein Produkt **nicht umbauen**.
> Du musst es **führen, fokussieren und erzählen**.

Wenn du willst, können wir als Nächstes:
✔️ ein konkretes **Dashboard-Layout pro Rolle** skizzieren
oder
✔️ deinen **Happy Path Schritt für Schritt durchgehen**
