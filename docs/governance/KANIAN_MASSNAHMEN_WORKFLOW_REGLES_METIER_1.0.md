# Neue Governance-Datei

Pfad:

```
docs/governance/KANIAN_MASSNAHMEN_WORKFLOW_REGLES_METIER_1.0.md
```

Status: **Verbindlich**

---

# 📘 Vollständiger Inhalt (Copy-Paste)

```
docs/governance/KANIAN_MASSNAHMEN_WORKFLOW_REGLES_METIER_1.0.md
```

---

# 🔒 KANIAN – REGLES METIER

# Maßnahmen-Workflow 1.0

*(Vorschläge, Freigabe, Verwerfen, Freigegeben)*

Status: Verbindlich
Version: 1.0
Gültig ab: sofort
Scope: grouped, Maßnahmen, Tickets, Ignore

Workflow-Version:

```
KANIAN_MASSNAHMEN_WORKFLOW_1.0
```

---

# 1️⃣ Grundprinzip

Maßnahmen entstehen **niemals direkt aus Antworten**.

Der Ablauf ist strikt zweistufig:

```
Antwort
↓
grouped Vorschlag (analytisch)
↓
Freigabeentscheidung
↓
Maßnahme + Ticket
```

Das System trennt strikt zwischen:

| Ebene    | Bedeutung              |
| -------- | ---------------------- |
| Antwort  | Faktische Beobachtung  |
| grouped  | Analytischer Vorschlag |
| Maßnahme | Operative Entscheidung |
| Ticket   | Operative Umsetzung    |

Antworten erzeugen niemals automatisch operative Maßnahmen.

---

# 2️⃣ Vorschlags-System (grouped)

## 2.1 Natur von grouped

`grouped` ist eine **analytische Projektion**.

grouped ist:

* keine persistierte Entität
* keine Maßnahme
* kein Ticket
* kein Status

grouped existiert ausschließlich als SQL-Projektion.

---

## 2.2 Erscheinungsregel

Ein Vorschlag erscheint nur wenn:

```
Antwort negativ
AND kein aktives Ticket existiert
AND kein Ignore-Eintrag existiert
```

Technische Umsetzung:

```
NOT EXISTS (begehungen_massnahmen + aktives Ticket)
NOT EXISTS (begehungen_vorschlag_ignore)
```

---

## 2.3 Gruppierungsregel

Ein grouped Vorschlag wird eindeutig bestimmt durch:

```
mandant_id
frage_id
pruefbereich_id
```

Antworttext ist **kein Bestandteil der Identität**.

Mehrere negative Antworten zur selben Frage werden zusammengefasst.

Anzeige erfolgt über:

```
anzahl
last_durchfuehrung
```

---

# 3️⃣ Vorschlag freigeben

## 3.1 Zweck

Freigabe bedeutet:

> Aus einem analytischen Vorschlag wird eine operative Maßnahme.

Freigabe erzeugt:

```
begehungen_massnahmen
+
Ticket
```

Eine Maßnahme ohne Ticket ist unzulässig.

---

## 3.2 Freigabeprozess

Beim Freigeben geschieht:

1. Dublettenprüfung
2. Maßnahme-Erstellung
3. Ticket-Erstellung
4. grouped verschwindet automatisch

---

## 3.3 Hard-Block (Dublette)

Freigabe ist **nicht erlaubt**, wenn bereits existiert:

```
mandant_id
frage_id
pruefbereich_id
UND Ticket offen
```

Ticket gilt als offen wenn:

```
status NOT IN (verified, closed, archived)
```

In diesem Fall muss das System blockieren.

Diese Regel ist deterministisch.

---

# 4️⃣ Kontext-Hinweis

Das System darf zusätzlich anzeigen:

```
offene Maßnahmen im selben Prüfbereich
```

Definition:

```
mandant_id
pruefbereich_id
Ticket offen
```

Diese Anzeige dient ausschließlich der Transparenz.

Sie darf:

* keine Blockade erzeugen
* keine Entscheidung automatisieren

Der Prüfer entscheidet.

---

# 5️⃣ Verwerfen (Ignore)

## 5.1 Zweck

Verwerfen bedeutet:

> Diese negative Antwort benötigt keine Maßnahme.

Das System speichert:

```
begehungen_vorschlag_ignore
```

---

## 5.2 Struktur

Ignore basiert auf:

```
mandant_id
frage_id
pruefbereich_id
```

Constraint:

```
UNIQUE (mandant_id, frage_id, pruefbereich_id)
```

---

## 5.3 Wirkung

Ein Ignore-Eintrag verhindert:

```
grouped Vorschlag
```

Der Vorschlag erscheint danach **nie wieder**.

Ignore beeinflusst:

* keine Tickets
* keine Maßnahmen
* keine Antworten

Ignore wirkt ausschließlich auf grouped.

---

# 6️⃣ Freigegebene Maßnahmen

Freigegebene Maßnahmen sind:

```
begehungen_massnahmen
```

mit verknüpftem:

```
ticket
```

Operativer Status wird ausschließlich bestimmt durch:

```
tickets.status
```

Maßnahmen besitzen keinen eigenen operativen Status.

---

# 7️⃣ Lebenszyklus

Der vollständige Workflow:

```
Antwort
↓
grouped Vorschlag
↓
Entscheidung

Freigeben
→ Maßnahme + Ticket

Verwerfen
→ Ignore

Ignoriert
→ grouped erscheint nie wieder
```

---

# 8️⃣ Systeminvarianten

Unzulässige Zustände:

```
Maßnahme ohne Ticket
Ticket ohne source_id
grouped trotz Ticket
grouped trotz Ignore
mehrere aktive Maßnahmen für gleiche Frage + Prüfbereich
textbasierte Blockierung
```

---

# 9️⃣ Auditpflicht

Auditpflichtig sind:

```
Vorschlag freigegeben
Vorschlag verworfen
Maßnahme erstellt
Maßnahme-Blockierung
Ticket erstellt
Ticket Statuswechsel
```

Audit muss enthalten:

```
mandant_id
frage_id
pruefbereich_id
user_id
timestamp
```

---

# 🔟 Änderungsregel

Änderungen an:

```
Freigabe-Workflow
Dublettenregel
Ignore-Regel
grouped-Logik
```

erfordern:

1. Governance-Anpassung
2. Versionserhöhung
3. Regressionstest
4. Code-Review

---

# 1️⃣1️⃣ Executive Summary

KANIAN garantiert:

* Deterministische Vorschlagslogik
* Strukturelle Maßnahmenidentität
* Keine Text-Identitätsfehler
* Klare Trennung Analyse / Operation
* Revisionssichere Entscheidungen
* Mandantenisolierung

---

# 🔐 Version

```
KANIAN_MASSNAHMEN_WORKFLOW_1.0
```

---

# Ergebnis

Jetzt ist der gesamte Workflow sauber definiert:

```
Antwort
→ grouped
→ Freigeben
→ Ticket
```

oder

```
Antwort
→ grouped
→ Verwerfen
→ Ignore
```

Deterministisch.
Auditfähig.
Enterprise-stabil.

---

# Wichtig

Diese Datei:

✔ widerspricht **nicht** deiner

* Qualitätsradar 3.1
* Fragen 1.0

✔ passt exakt zu deinem Code:

```
grouped query
ignore table
tickets
massnahmen
```

✔ zerstört keine Logik.

---

Wenn du möchtest, können wir als nächsten Schritt noch etwas sehr Wichtiges prüfen:

**Ob dein Datenbank-Index für Regel 8.2 (Dublettenregel) wirklich 100 % sicher ist.**

Da gibt es einen kleinen Trick mit **Partial Unique Index**, der viele Enterprise-Systeme schützt.
