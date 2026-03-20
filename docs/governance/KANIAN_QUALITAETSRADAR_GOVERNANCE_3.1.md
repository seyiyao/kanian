
## `docs/governance/KANIAN_QUALITAETSRADAR_GOVERNANCE_3.1.md`

*(Vollständiger Ersatz von 3.0)*

---

# 🔒 KANIAN – REGLES METIER

## Qualitätsradar 3.1

*(Enterprise Hardened – Structurally Deterministic)*

Status: Verbindlich
Gültig ab: Version 3.1
Scope: Templates, Sessions, Antworten, grouped, Ignore, Maßnahmen, Tickets
Workflow-Version: `KANIAN_QUALITAETSRADAR_FLOW_3.1`

---

# 🔎 Struktur-Hinweis

Die strukturellen Regeln zu:

* Fragen
* Prüfbereichen

sind ausgelagert in:

```
docs/governance/KANIAN_FRAGEN_REGLES_METIER_1.0.md
docs/governance/KANIAN_PRUEFBEREICHE_REGLES_METIER_1.0.md
```

Diese Datei enthält **keine Identitäts- oder Strukturregeln** für diese Entitäten.

Sie regelt ausschließlich die **Systemlogik des Qualitätsradars**.

---

# 1️⃣ Architektur-Grundprinzip

Das Qualitätsradar besteht aus logisch getrennten Ebenen:

1. Templates (Generator)
2. Sessions (Snapshot-Container)
3. Session-Fragen (Snapshot)
4. Antworten (Faktenbasis)
5. grouped (analytische Projektion)
6. Maßnahmen (operative Quelle)
7. Tickets (einzige operative Wahrheit)
8. Ignore (analytische Filterpersistenz)

Keine Ebene darf implizit eine andere überschreiben.

Templates erzeugen.
Sessions fixieren.
Tickets entscheiden.

---

# 2️⃣ Mandantenisolierung (Hard Rule)

Alle fachlichen Tabellen besitzen:

```
mandant_id NOT NULL
```

Alle Queries müssen mandantenbezogen erfolgen.

Cross-Tenant-Zugriff ist ein Systemfehler.

---

# 3️⃣ Template-System (Generator-Regel)

## 3.1 Rolle

`begehung_templates` ist:

* Generator
* Governance-Werkzeug
* Versionierbar
* Kein Live-Controller

Template ist nicht Source of Truth.

---

## 3.2 Freigabe-Regel

Template-Freigabe darf:

* neue Fragen gemäß Fragen-Regles-Metier erzeugen
* niemals bestehende Fragen überschreiben
* niemals Fragen verschieben
* niemals Fragen löschen
* niemals Antwortsets ändern

Freigabe ist additiv und idempotent.

---

# 4️⃣ Session-System (Snapshot-Invariante)

## 4.1 Snapshot-Regel

`begehungen_session_fragen.daten` speichert:

* vollständige Kopie der Frage
* answer_set_key
* answer_set_version
* strukturelle Einbettung

Session ist historisch stabil.

---

## 4.2 Unveränderlichkeitsregel

Nach Erstellung einer Session dürfen Änderungen an:

* Frage
* AnswerSet
* Prüfbereich

keine Auswirkung auf bestehende Sessions haben.

Snapshot ist absolut.

---

# 5️⃣ Antwort-System (Determinismus)

`begehungen_antworten` ist Faktenbasis.

Antworten sind:

* an frage_id gebunden
* nicht rückwirkend reinterpretierbar
* durch DB-Trigger validiert

Antwortstruktur darf nicht rückwirkend verändert werden.

---

# 6️⃣ grouped-System (Analytische Projektion)

## 6.1 Definition

grouped ist:

* keine persistierte Entität
* keine Maßnahme
* kein Ticket
* kein Status

grouped ist eine deterministische SQL-Projektion.

---

## 6.2 Erscheinungsregel

Ein grouped-Eintrag erscheint wenn:

```
Antwort ist negativ
AND kein aktives Ticket existiert
AND kein Ignore-Eintrag existiert
```

Technisch abgesichert durch:

* NOT EXISTS (begehungen_vorschlag_ignore)
* NOT EXISTS (aktive Tickets)

grouped besitzt keine eigene Wahrheit.

---

# 7️⃣ Ignore-System (Analytischer Filter)

## 7.1 Zweck

`begehungen_vorschlag_ignore` speichert:

> Diese negative Antwort benötigt keine Maßnahme.

Ignore ist:

* keine Maßnahme
* kein Ticket
* kein Status
* keine operative Entscheidung

Ignore wirkt ausschließlich auf grouped.

---

## 7.2 Strukturregel

Unique:

```
(mandant_id, frage_id, pruefbereich_id)
```

Ignore darf:

* kein Ticket erzeugen
* keine Maßnahme ändern
* keinen Status manipulieren

---

# 8️⃣ Maßnahmen-System (Operative Ebene)

## 8.1 Grundsatz

Maßnahme ohne Ticket ist operativ ungültig.

Operativer Status wird ausschließlich aus:

```
tickets.status
```

abgeleitet.

Maßnahmen besitzen keinen eigenständigen operativen Status.

---

## 8.2 Strukturelle Dublettenregel (Hard Block)

Eine Maßnahme darf nicht erstellt werden, wenn bereits existiert:

```
mandant_id
frage_id
pruefbereich_id
UND Ticket mit Status NOT IN (verified, closed, archived)
```

Diese Regel:

* ist deterministisch
* ist textunabhängig
* ist zwingend zu blockieren
* ist technisch absicherbar (Index + Query)

---

## 8.3 Text ist keine Identität

Textähnlichkeit oder Wortgleichheit:

* definiert keine Maßnahme-Identität
* darf niemals automatisch blockieren
* besitzt keine strukturelle Bedeutung

Substring-Vergleiche sind organisatorische Hilfsmittel,
keine Governance-Regel.

---

## 8.4 Kontext-Transparenz (Soft Hinweis)

Bei Erstellung einer Maßnahme darf das System anzeigen:

Alle offenen Maßnahmen im selben:

```
mandant_id
pruefbereich_id
```

Diese Anzeige:

* blockiert nicht
* verändert keine Daten
* ist rein informativ
* dient organisatorischer Transparenz

---

## 8.5 Identitätsdefinition

Maßnahmenidentität basiert ausschließlich auf:

```
mandant_id
frage_id
pruefbereich_id
```

Text ist niemals Identität.

---

# 9️⃣ Ticket-System (Einzige operative Wahrheit)

Ticket-Status bestimmt:

* open
* in_progress
* ready_for_review
* verified
* closed
* archived

Finalzustände sind unveränderlich gemäß
`KANIAN_TASK_FLOW_1.0`.

---

# 🔟 System-Invarianten

Unzulässige Zustände:

* Maßnahme ohne Ticket
* Ticket ohne source_id
* grouped trotz aktivem Ticket
* grouped trotz Ignore
* Cross-Tenant-Zugriff
* Textbasierte Blockierung

---

# 1️⃣1️⃣ Audit-Pflicht

Auditpflichtig sind:

* Template-Freigabe
* Maßnahme-Erstellung
* Maßnahme-Blockierung (Hard Rule)
* Ticket-Erstellung
* Ticket-Statuswechsel
* Ignore-Entscheidung

---

# 1️⃣2️⃣ Änderungsregel

Änderungen an:

* Dublettenregel
* grouped-Logik
* Ticket-Logik
* Ignore-Logik

erfordern:

1. Anpassung dieser Datei
2. Versionsanhebung
3. Regressionstest
4. Code-Review

---

# 1️⃣3️⃣ Executive Summary

KANIAN garantiert:

* Snapshot-Isolation
* Deterministische Projektion
* Strukturelle Identitätsdefinition
* Keine textbasierte Identität
* Operative Eindeutigkeit
* Mandantenisolierung
* Audit-Fähigkeit

---

# 🔐 Version

```
KANIAN_QUALITAETSRADAR_3.1
```

---

# ✅ Ergebnis

Jetzt ist es:

✔ Kein implizites Text-Blocking
✔ Strukturelle Dubletten sauber definiert
✔ Soft-Warnung klar erlaubt
✔ Kein Widerspruch zu Fragen/Prüfbereiche
✔ Enterprise-revisionssicher

---

Wenn du willst, prüfen wir als nächsten Schritt:

* Ob dein Unique-Partial-Index exakt zu 8.2 passt
* Oder ob wir ihn minimal schärfen sollten

Architektur ist jetzt sauber.
