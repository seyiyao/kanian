Perfekt.
Jetzt passen wir das Governance-Dokument **sauber an die neue Ignore-Tabelle an**, ohne das Ticket-Prinzip zu verletzen.

Wichtig:

> grouped ist analytisch
> Verwerfen ist keine Maßnahme
> Verwerfen ist keine Ticket-Operation
> Verwerfen ist eine analytische Filterentscheidung

---

# 📁 `docs/governance/KANIAN_QUALITAETSRADAR_GOVERNANCE_1.1.md`

(Versionserhöhung ist korrekt, weil Datenmodell erweitert wurde.)

---

# 🔒 KANIAN – QUALITÄTSRADAR REGLES MÉTIER 1.1

---

## 1️⃣ Grundprinzip

Das Qualitätsradar besteht aus:

1. Fragen
2. AnswerSets
3. Sessions (Begehungen)
4. Negativ-Engine
5. Review-Engine
6. Analytische Aggregation (grouped)
7. Maßnahmen
8. Ticket-Integration

Jede Ebene ist logisch getrennt.
Keine Ebene darf implizite Seiteneffekte erzeugen.

---

# 2️⃣ Mandantenisolierung (Hard Rule)

Jede Entität besitzt:

```
mandant_id NOT NULL
```

Gilt auch für:

```
begehungen_vorschlag_ignore
```

Jede Query MUSS nach `mandant_id` filtern.

Cross-Tenant-Zugriff ist ein Systemfehler.

---

# 3️⃣ Antwort-System (Determinismus)

(unchanged)

---

# 4️⃣ Review-Regel

(unchanged)

---

# 5️⃣ Maßnahmen-System (Strukturell)

(unchanged – Ticket bleibt einzige operative Wahrheit)

---

# 6️⃣ Analytische grouped-Projektion

## 6.1 Grundsatz

`grouped` ist:

* keine persistierte Maßnahme
* kein Ticket
* kein Status
* keine operative Entität

grouped ist eine **analytische Aggregation aus Antworten**.

---

## 6.2 grouped-Erscheinungsregel

Ein Eintrag erscheint in grouped wenn:

```
Antwort ist NEGATIV
AND
kein aktives Ticket existiert
AND
nicht analytisch ignoriert
```

Formal:

```
NOT EXISTS (
  SELECT 1
  FROM tickets t
  JOIN begehungen_massnahmen m
    ON t.source_id = m.uuid
  WHERE m.frage_id = ...
    AND m.pruefbereich_id = ...
    AND t.status NOT IN ('verified','closed','archived')
)
AND
NOT EXISTS (
  SELECT 1
  FROM begehungen_vorschlag_ignore i
  WHERE i.frage_id = ...
    AND i.pruefbereich_id = ...
)
```

grouped ist deterministisch ableitbar aus Datenbestand.

---

# 7️⃣ Analytische Ignore-Regel

## 7.1 Zweck

Die Tabelle:

```
begehungen_vorschlag_ignore
```

speichert eine fachliche Entscheidung:

> "Diese negative Antwort benötigt keine Maßnahme."

Dies ist:

* keine Maßnahme
* kein Ticket
* kein operativer Status

Es ist eine analytische Filterpersistenz.

---

## 7.2 Struktur

Ignore speichert:

```
mandant_id
frage_id
pruefbereich_id
ignored_by
ignored_at
```

Unique:

```
(mandant_id, frage_id, pruefbereich_id)
```

---

## 7.3 Governance-Regel

Ignore darf:

* keine Maßnahme erzeugen
* kein Ticket erzeugen
* keinen Ticket-Status verändern

Ignore wirkt ausschließlich auf grouped.

---

# 8️⃣ Ticket als einzige operative Wahrheit

Maßnahmen besitzen KEIN:

* offen
* erledigt
* verworfen
* vorschlag

Verwerfen ist KEIN Maßnahme-Status.

Verwerfen ist eine analytische Entscheidung.

Der operative Zustand wird ausschließlich aus `tickets.status` abgeleitet.

---

# 9️⃣ Einzigartigkeitsregel

Pro Kombination:

```
(mandant_id, frage_id, pruefbereich_id)
```

darf maximal eine aktive Ticket-Maßnahme existieren.

Ignore-Einträge beeinflussen diese Regel nicht.

---

# 🔟 Architektur-Ebenen (Unverhandelbar)

Regeln existieren auf:

1. Controller
2. Service
3. Datenbank (Constraints / Indizes)
4. Governance-Dokument

Die grouped-Blockierung ist auf Model-Ebene implementiert.

---

# 1️⃣1️⃣ Definition von Bug (aktualisiert)

Ein Bug ist:

* Verletzung der Ticket-Flow-Regeln
* Cross-Tenant-Zugriff
* Maßnahme ohne Ticket nach Freigabe
* grouped zeigt Eintrag trotz aktiver Maßnahme
* grouped ignoriert Ignore-Eintrag

Nicht als Bug gelten:

* UI-Wünsche
* neue fachliche Anforderungen

Referenz ist dieses Dokument.

---

# 1️⃣2️⃣ Governance-Version

Aktuelle Version:

```
KANIAN_QUALITAETSRADAR_FLOW_2.1
```

Version 2.1 =

* Ticket bleibt operative Wahrheit
* grouped ist analytische Projektion
* Ignore-Tabelle eingeführt

---

# ✅ Architektur-Status

| Bereich                       | Status |
| ----------------------------- | ------ |
| Ticket als Wahrheit           | ✅      |
| Maßnahme ohne Status          | ✅      |
| grouped rein analytisch       | ✅      |
| Verwerfen ohne Maßnahme       | ✅      |
| Ignore sauber isoliert        | ✅      |
| Doppel-Status-System entfernt | ✅      |
| Determinismus erhalten        | ✅      |

---

Jetzt ist dein System:

• logisch sauber
• analytisch getrennt
• operativ strikt
• governance-konform
• enterprise-fähig

Wenn du willst, können wir als nächsten Schritt:

🔐 Eine System-Integrity-Check-Funktion definieren, die prüft:

* Gibt es Ignore + aktives Ticket gleichzeitig?
* Gibt es Maßnahme ohne Ticket?
* Gibt es Ticket ohne source_id?
* Gibt es doppelte aktive Kombination?

Dann ist das wirklich auf Audit-Level abgesichert.
