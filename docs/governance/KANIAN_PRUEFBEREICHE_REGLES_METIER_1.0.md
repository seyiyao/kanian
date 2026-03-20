docs/governance/KANIAN_PRUEFBEREICHE_REGLES_METIER_1.0.md
```

Status: Verbindlich
Scope: `begehungen_pruefbereiche`
Version: 1.0
Gültig ab: sofort

---

# 🔒 KANIAN – REGLES METIER

# Prüfbereiche-System 1.0

*(Strukturelle Kontext-Ebene – Enterprise Hardened)*

---

# 1️⃣ Grundprinzip

Ein Prüfbereich ist eine **strukturelle Kontext-Einheit**.

Er definiert:

* organisatorischen Prüfkontext
* Zuordnung von Fragen
* Kontext von Sessions
* Kontext von Maßnahmen

Ein Prüfbereich ist **kein operatives Objekt**.

Er ist strukturelle Governance-Ebene.

---

# 2️⃣ Identität

Ein Prüfbereich wird eindeutig definiert durch:

```
uuid
mandant_id
```

UUID ist die fachliche Identität des Kontexts.

Der Titel ist rein semantisch.

Theme ist strukturelle Klassifikation.

---

# 3️⃣ Kontextfunktion

Ein Prüfbereich dient als:

* Container für Fragen
* Container für Sessions
* Container für Maßnahmen
* Kontextanker für grouped-Projektion

Ohne Prüfbereich:

* keine Frage
* keine Session
* keine Maßnahme

---

# 4️⃣ Mandantenisolierung

Alle Prüfbereiche besitzen:

```
mandant_id NOT NULL
```

Alle Abfragen müssen mandantenbezogen erfolgen.

Cross-Tenant-Zugriff ist ein Systemfehler.

---

# 5️⃣ Änderungsregeln

## 5.1 Titel

Der Titel darf geändert werden.

Begründung:

* Historische Sessions referenzieren UUID, nicht Titel
* Antworten speichern keine Titelkopie
* Reporting bleibt deterministisch

Titeländerung ist semantisch.

---

## 5.2 Theme

Theme ist strukturelle Klassifikation.

Theme steuert:

* Experten-Zugriff
* Reporting-Filtern
* Governance-Zuordnung

Regel:

Theme darf nur geändert werden, solange der Prüfbereich nicht produktiv genutzt wurde.

Produktive Nutzung liegt vor, wenn mindestens eines zutrifft:

* Sessions existieren
* Fragen existieren
* Maßnahmen existieren

Nach produktiver Nutzung ist Theme unveränderlich.

---

# 6️⃣ Deaktivierungsregel (Soft Delete)

Ein Prüfbereich wird nicht physisch gelöscht.

DELETE ist unzulässig.

Erlaubt ist ausschließlich:

```
aktiv = false
```

---

## 6.1 Deaktivierung nur zulässig wenn:

Alle folgenden Bedingungen erfüllt sind:

1. Keine aktiven Fragen mit diesem `pruefbereich_id`
2. Keine Sessions mit diesem `pruefbereich_id`
3. Keine Maßnahmen mit diesem `pruefbereich_id`

Wenn eine dieser Bedingungen erfüllt ist:

→ Deaktivierung ist unzulässig.

Begründung:

Struktureller Kontext darf nicht entwertet werden, wenn operative oder historische Daten existieren.

---

# 7️⃣ Snapshot-Schutz

Sessions speichern:

```
pruefbereich_id
```

Session-Fragen speichern:

```
frage_uuid
```

Antworten speichern:

```
frage_id
```

Wenn ein Prüfbereich deaktiviert wird, während Sessions existieren:

* Historische Kontextintegrität wird gefährdet
* Reporting wird inkonsistent
* grouped-Projektionen werden verzerrt

Daher gilt:

Kontext darf nicht deaktiviert werden, solange Historie existiert.

---

# 8️⃣ Reaktivierung

Ein deaktivierter Prüfbereich darf reaktiviert werden.

Reaktivierung ändert keine UUID.

Reaktivierung ist zulässig, sofern Mandanten- und Rollenregeln eingehalten werden.

---

# 9️⃣ Systeminvarianten

Unzulässige Zustände:

* Prüfbereich ohne Mandant
* Theme-Änderung nach produktiver Nutzung
* Deaktivierung bei existierenden Sessions
* Deaktivierung bei existierenden Maßnahmen
* Physisches Löschen eines Prüfbereichs
* Cross-Tenant-Zugriff

---

# 🔟 Integritätsprinzip

Prüfbereich ist:

Struktur.

Struktur ist langlebig.

Struktur darf nicht instabil werden, wenn operative Daten existieren.

Enterprise-Regel:

> Kontext ist stabiler als Inhalt.

---

# 1️⃣1️⃣ Auditpflicht

Auditpflichtig sind:

* Erstellung
* Titeländerung
* Theme-Änderung (sofern zulässig)
* Deaktivierung
* Reaktivierung

Audit muss enthalten:

* pruefbereich_id
* mandant_id
* alter Zustand
* neuer Zustand
* Rolle des Benutzers

---

# 1️⃣2️⃣ Beziehung zu anderen Regles-Metier

Fragen-Regeln sind separat definiert in:

```
KANIAN_FRAGEN_REGLES_METIER_1.0.md
```

Qualitätsradar-Systemregeln sind definiert in:

```
KANIAN_QUALITAETSRADAR_GOVERNANCE_3.0.md
```

Diese Datei regelt ausschließlich:

* strukturelle Integrität der Prüfbereiche

Keine Fragen-Identitätslogik.
Keine grouped-Logik.
Keine Ticket-Logik.

---

# 1️⃣3️⃣ Executive Summary

KANIAN garantiert für Prüfbereiche:

* Mandantenisolierung
* Kontext-Stabilität
* Soft-Delete-Schutz
* Snapshot-Sicherheit
* Theme-Unveränderlichkeit nach Nutzung
* Keine rückwirkende Strukturmutation
* Auditierbarkeit

---

# 🔐 Version

```
KANIAN_PRUEFBEREICHE_REGLES_METIER_1.0
```

---

# 🎯 Ergebnis

Jetzt hast du:

* Fragen → eigene Governance-Datei
* Prüfbereiche → eigene Governance-Datei
* Qualitätsradar → System-Governance
* Keine Überschneidungen
* Keine impliziten Konflikte
* Klare Verantwortlichkeiten

Modular.
Revisionsfähig.
Enterprise-stabil.

---

Wenn du willst, machen wir jetzt Phase 2:

👉 Technische Durchsetzung auf DB-Ebene (Constraints + Checks + Trigger)
Damit die Regeln nicht nur im Dokument stehen, sondern **erzwingbar sind**.
