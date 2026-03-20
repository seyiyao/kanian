Perfekt.
Jetzt machen wir das **architektonisch sauber getrennt**.

Ziel:

* Qualitätsradar-Governance 3.0 enthält **keine Prüfbereich-Regeln mehr**
* Prüfbereich-Regeln leben ausschließlich in
  `KANIAN_PRUEFBEREICHE_REGLES_METIER_1.0.md`
* Keine Dopplung
* Keine impliziten Regeln
* Keine Widersprüche

---

# 📄 Vollständig bereinigte Datei

## `docs/governance/KANIAN_QUALITAETSRADAR_GOVERNANCE_3.0.md`

*(Prüfbereich-Regeln ausgelagert)*

---

# 🔒 KANIAN – REGLES METIER

## Qualitätsradar 3.0

*(Enterprise Hardened – Structurally Final)*

Status: Verbindlich
Gültig ab: Version 3.0
Scope: Templates, Sessions, Antworten, grouped, Ignore, Maßnahmen, Tickets
Workflow-Version: `KANIAN_QUALITAETSRADAR_FLOW_3.0`

---

## 🔎 Struktur-Hinweis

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

Strukturelle Kontexte (Fragen, Prüfbereiche) sind separat geregelt.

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

Mandantenisolierung ist nicht delegierbar.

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

Idempotenz und Identität sind im Fragen-Regles-Metier definiert.

---

# 4️⃣ Session-System (Snapshot-Invariante)

## 4.1 Snapshot-Regel

`begehungen_session_fragen.daten` speichert:

* vollständige Kopie der Frage
* answer_set_key
* answer_set_version
* Struktur

Session ist historisch stabil.

---

## 4.2 Unveränderlichkeitsregel

Nach Erstellung einer Session dürfen Änderungen an:

* Frage
* AnswerSet
* strukturellem Kontext (z.B. Prüfbereich)

keine Auswirkung auf bestehende Sessions haben.

Snapshot ist absolut.

---

# 5️⃣ Antwort-System (Determinismus)

`begehungen_antworten` ist Faktenbasis.

Antworten sind:

* an frage_id gebunden
* nicht rückwirkend reinterpretierbar
* validiert durch Trigger (z.B. enforce_answer_scale)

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

---

## 8.2 Einzigartigkeitsregel

Pro Kombination:

```
(mandant_id, frage_id, pruefbereich_id)
```

darf maximal eine aktive Maßnahme existieren.

---

# 9️⃣ Ticket-System (Einzige operative Wahrheit)

Ticket-Status bestimmt:

* offen
* verified
* closed
* archived

Maßnahmen besitzen keinen eigenständigen operativen Status.

Tickets sind finale Wahrheit.

---

# 🔟 System-Invarianten

Unzulässige Zustände:

* Maßnahme ohne Ticket
* Ticket ohne source_id
* grouped trotz aktivem Ticket
* grouped trotz Ignore
* Physisches Löschen fachlicher Entitäten
* Cross-Tenant-Zugriff

Strukturelle Regeln für Fragen und Prüfbereiche sind separat geregelt.

---

# 1️⃣1️⃣ Audit-Pflicht

Auditpflichtig sind:

* Template-Freigabe
* Maßnahme-Freigabe
* Ticket-Erstellung
* Ticket-Statuswechsel
* Ignore-Entscheidung

Fragen- und Prüfbereich-bezogene Audits sind in den jeweiligen Regles-Metier definiert.

---

# 1️⃣2️⃣ Änderungsregel

Änderungen an:

* Template-Freigabe
* grouped-Logik
* Maßnahmen-Logik
* Ticket-Logik
* Ignore-Logik

erfordern:

1. Anpassung dieses Dokuments
2. Versionsanhebung
3. Regressionstest
4. Code-Review

Strukturelle Änderungen an Fragen oder Prüfbereichen erfordern Anpassung der jeweiligen separaten Governance-Dateien.

---

# 1️⃣3️⃣ Executive Summary

KANIAN garantiert:

* Snapshot-Isolation
* Deterministische grouped-Projektion
* Soft-Delete-Sicherheit
* Audit-Fähigkeit
* Mandantenisolierung
* Operative Eindeutigkeit
* Keine rückwirkende Datenmutation

Strukturelle Kontexte sind separat geregelt.

---

# 🔐 Version

```
KANIAN_QUALITAETSRADAR_3.0
```

---

# ✅ Ergebnis

Jetzt ist die Trennung sauber:

| Ebene                 | Datei                                  |
| --------------------- | -------------------------------------- |
| Fragen                | KANIAN_FRAGEN_REGLES_METIER_1.0        |
| Prüfbereiche          | KANIAN_PRUEFBEREICHE_REGLES_METIER_1.0 |
| Qualitätsradar-System | KANIAN_QUALITAETSRADAR_GOVERNANCE_3.0  |

Keine Doppelregeln.
Keine impliziten Konflikte.
Keine versteckten Strukturannahmen.

Modular.
Revisionsfähig.
Enterprise-konform.

---

Wenn du willst, gehen wir jetzt wirklich tief:

👉 Prüfen wir alle FK-Constraints gegen die drei Governance-Dateien
👉 oder bauen wir eine formale „System-Invarianten-Matrix“ für Audit-Zwecke
