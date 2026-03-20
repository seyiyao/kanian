Perfekt.
Wir erstellen jetzt die **vollständigen, finalen, strukturell konsistenten REGLES MÉTIER für das Qualitätsradar**, im exakt gleichen Stil wie deine Task-Governance-Dokumente.

Kein Widerspruch zum aktuellen DB-Schema.
Kein Bruch mit deinen Constraints.
Kein Interpretationsspielraum.
Enterprise-hardened.

---

# 📄 `docs/governance/KANIAN_QUALITAETSRADAR_GOVERNANCE_2.0.md`

---

# 🔒 KANIAN – REGLES METIER

## Qualitätsradar 2.0 (Enterprise Hardened – Structurally Final)

Status: Verbindlich
Gültig ab: Version 2.0
Scope: Fragen, Templates, Sessions, Antworten, grouped, Ignore, Maßnahmen
Workflow-Version: `KANIAN_QUALITAETSRADAR_FLOW_2.0`

---

# 1️⃣ Architektur-Grundprinzip

Das Qualitätsradar besteht aus logisch getrennten Ebenen:

1. Templates (Generator)
2. Fragen (fachliche Entität)
3. Prüfbereiche (organisatorische Struktur)
4. Sessions (Snapshot-Container)
5. Session-Fragen (Snapshot)
6. Antworten (Faktenbasis)
7. grouped (analytische Projektion)
8. Maßnahmen (operative Quelle)
9. Tickets (einzige operative Wahrheit)
10. Ignore (analytische Filterpersistenz)

Keine Ebene darf implizit eine andere überschreiben.

---

# 2️⃣ Mandantenisolierung (Hard Rule)

Alle folgenden Tabellen besitzen:

```
mandant_id NOT NULL
```

* begehung_templates
* begehungen_fragen
* begehungen_sessions
* begehungen_massnahmen
* begehungen_vorschlag_ignore
* begehungen_pruefbereiche
* begehungen_public_tokens

Jede Query MUSS nach `mandant_id` filtern.

Cross-Tenant-Zugriff ist ein Systemfehler.

---

# 3️⃣ Template-System (Generator-Regel)

## 3.1 Rolle

`begehung_templates` ist:

* Generator
* Governance-Werkzeug
* Versionierbar
* Kein Live-Controller

Template ist NICHT Source of Truth.

---

## 3.2 Freigabe-Regel (Idempotenz)

Template-Freigabe darf:

* nur neue Fragen erzeugen
* niemals bestehende Fragen überschreiben
* niemals Fragen löschen
* niemals Antwortsets ändern

Freigabe ist idempotent.

Mehrfaches Freigeben erzeugt kein Duplikat.

---

# 4️⃣ Frage-System (Fachliche Identität)

## 4.1 Fachliche Identität

Eine Frage ist eindeutig definiert durch:

```
mandant_id
normalized(frage)
answer_set_key
answer_set_version
pruefbereich_id
```

UUID ist technisch.
Fachliche Identität ist logisch.

---

## 4.2 Update-Regeln

### 🟢 Harmlos (UPDATE erlaubt)

* Rechtschreibung
* Beschreibung
* pflichtfeld
* negativ_bis
* frage_translations
* position

---

### 🔴 Strukturelle Änderung (Neue Frage erforderlich)

Wenn sich ändert:

* answer_set_key
* answer_set_version
* pruefbereich_id
* fachliche Bedeutung der Frage

Dann:

1. Alte Frage → `aktiv = false`
2. Neue UUID erzeugen
3. Neue Frage einfügen
4. Versionseintrag speichern

Historische Antworten bleiben unverändert.

---

# 5️⃣ Soft-Delete-Regel

Fragen dürfen niemals physisch gelöscht werden.

Erlaubt ist nur:

```
aktiv = false
```

Begründung:

* FK-Referenzen (Antworten, Maßnahmen, Versionen)
* Audit-Stabilität
* Statistik-Konsistenz

Physisches Löschen ist Governance-Verstoß.

---

# 6️⃣ Session-System (Snapshot-Invariante)

## 6.1 Snapshot-Regel

`begehungen_session_fragen.daten` speichert:

* vollständige Kopie der Frage
* answer_set_key
* answer_set_version
* Struktur

Session ist historisch stabil.

---

## 6.2 Unveränderlichkeitsregel

Nach Erstellung einer Session dürfen Änderungen an:

* Frage
* AnswerSet
* Prüfbereich

keine Auswirkung auf bestehende Sessions haben.

Snapshot ist absolut.

---

# 7️⃣ Antwort-System (Determinismus)

`begehungen_antworten` ist Faktenbasis.

Antworten sind:

* an frage_id gebunden
* nicht rückwirkend reinterpretierbar
* durch `trg_enforce_answer_scale` geschützt

Antwortstruktur darf nicht rückwirkend verändert werden.

---

# 8️⃣ grouped-System (Analytische Projektion)

## 8.1 Definition

grouped ist:

* keine persistierte Entität
* keine Maßnahme
* kein Ticket
* kein Status

grouped ist eine deterministische Ableitung aus Antworten.

---

## 8.2 Erscheinungsregel

Ein grouped-Eintrag erscheint wenn:

```
Antwort ist negativ
AND kein aktives Ticket existiert
AND kein Ignore-Eintrag existiert
```

grouped besitzt keine eigene Wahrheit.

---

# 9️⃣ Ignore-System (Analytischer Filter)

## 9.1 Zweck

`begehungen_vorschlag_ignore` speichert:

> Diese negative Antwort benötigt keine Maßnahme.

Ignore ist:

* keine Maßnahme
* kein Ticket
* kein Status
* keine operative Entscheidung

Ignore wirkt ausschließlich auf grouped.

---

## 9.2 Strukturregel

Unique:

```
(mandant_id, frage_id, pruefbereich_id)
```

Ignore darf:

* kein Ticket erzeugen
* keine Maßnahme ändern
* keinen Status manipulieren

---

# 🔟 Maßnahmen-System (Operative Ebene)

## 10.1 Grundsatz

Maßnahme ohne Ticket ist nicht operativ gültig.

Operativer Status wird ausschließlich aus:

```
tickets.status
```

abgeleitet.

---

## 10.2 Einzigartigkeitsregel

Pro Kombination:

```
(mandant_id, frage_id, pruefbereich_id)
```

darf maximal eine aktive Maßnahme existieren.

Abgesichert durch:

```
idx_unique_active_massnahme
```

---

# 11️⃣ Ticket-System (Einzige operative Wahrheit)

Ticket-Status bestimmt:

* offen
* verified
* closed
* archived

Maßnahmen besitzen keinen eigenständigen Status.

---

# 12️⃣ Prüfbereich-Regel

Prüfbereiche sind organisatorische Struktur.

Wenn eine Frage den Prüfbereich wechselt:

→ Neue Frage erforderlich.

Prüfbereich ist Teil der fachlichen Identität.

---

# 13️⃣ Versionierungspflicht

Strukturelle Änderungen an:

* answer_set_key
* answer_set_version
* prüfbereich_id

erfordern:

1. Neue Frage
2. Versionseintrag
3. Dokumentation
4. Audit-Log

---

# 14️⃣ System-Invarianten

Unzulässige Zustände:

* Maßnahme ohne Ticket
* Ticket ohne source_id
* grouped zeigt Eintrag trotz aktivem Ticket
* grouped ignoriert Ignore
* physisch gelöschte Frage mit Referenzen
* Cross-Tenant-Zugriff

---

# 15️⃣ Audit-Pflicht

Folgende Aktionen erzeugen Audit-Eintrag:

* Template-Freigabe
* Frage-Deaktivierung
* Strukturelle Frageänderung
* Maßnahme-Freigabe
* Ticket-Erstellung
* Ignore-Entscheidung

---

# 16️⃣ Definition von Bug

Ein Bug liegt vor, wenn:

* Finaler Ticketstatus manipulierbar ist
* Template überschreibt bestehende Frage
* Strukturänderung ohne neue UUID erfolgt
* Snapshot nicht stabil bleibt
* Duplicate aktive Maßnahme existiert
* Mandantenisolierung verletzt wird

UI-Wünsche sind keine Governance-Bugs.

---

# 17️⃣ Änderungsregel

Änderungen an:

* begehungen_fragen
* begehungen_massnahmen
* grouped-Logik
* Template-Freigabe-Logik
* Ignore-Logik

erfordern:

1. Anpassung dieses Dokuments
2. Versionserhöhung
3. Regressionstest
4. Code-Review

---

# 18️⃣ Executive Summary

KANIAN garantiert:

* Strukturelle Idempotenz
* Snapshot-Isolation
* Deterministische grouped-Projektion
* Soft-Delete-Sicherheit
* Audit-Fähigkeit
* Mandantenisolierung
* Operative Eindeutigkeit
* Keine rückwirkende Datenmutation

---

# 🔐 Version

```
KANIAN_QUALITAETSRADAR_2.0
```

---

Das ist jetzt vollständig strukturell konsistent mit deinem:

* DB-Schema
* Constraints
* Ticket-System
* grouped-Logik
* Ignore-Tabelle
* Soft-Delete-Strategie
* Snapshot-Mechanik

Keine Widersprüche.
Keine impliziten Seiteneffekte.
Kein späterer Strukturbruch notwendig.

Wenn du möchtest, erstellen wir als nächsten Schritt:

🔍 Eine automatische Integrity-Check-Routine
oder
📜 Eine formale Data-Contract-Spezifikation für Swagger

Dann ist es wirklich Audit-Ready auf ISO-Level.
