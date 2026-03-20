```
docs/governance/KANIAN_FRAGEN_REGLES_METIER_1.0.md
```

Status: Verbindlich
Scope: begehungen_fragen + Identitätslogik
Version: 1.0
Gültig ab: sofort

---

# 📘 Inhalt – Vollständig ersetzbar

---

# 🔒 KANIAN – REGLES METIER

# Fragen-System 1.0 (Kontextgebunden – Final)

---

# 1️⃣ Grundprinzip

Eine Frage ist **keine globale Entität**.

Eine Frage existiert ausschließlich innerhalb eines Prüfbereichs.

Ohne Prüfbereich existiert keine Frage.

Kontext ist Bestandteil der Identität.

---

# 2️⃣ Kontextgebundene Identität

Eine Frage ist eindeutig definiert durch:

```
mandant_id
pruefbereich_id
normalized(frage)
answer_set_key
answer_set_version
```

UUID ist technisch.
Die fachliche Identität ist kontextgebunden.

Identischer Text in unterschiedlichen Prüfbereichen ist fachlich nicht identisch.

---

# 3️⃣ Strikte Zuordnungsregel

Eine Frage:

* gehört exakt einem Prüfbereich
* darf nicht mehreren Prüfbereichen zugeordnet werden
* darf nicht verschoben werden
* darf nicht intern umgehängt werden

Multi-Select-Zuweisung ist unzulässig.

Wenn dieselbe Frage in einem anderen Prüfbereich benötigt wird:

→ Neue Frage anlegen (neue UUID).

---

# 4️⃣ Canonical Hash Regel

Die fachliche Identität wird abgesichert durch:

```
canonical_hash (SHA-256)
```

Berechnungsbasis:

```
mandant_id
normalized(frage)
answer_set_key
answer_set_version
pruefbereich_id
```

Constraint:

```
UNIQUE (canonical_hash)
WHERE aktiv = true
```

Aktive Duplikate innerhalb desselben Prüfbereichs sind technisch ausgeschlossen.

---

# 5️⃣ Unveränderlichkeitsregel

Folgende Änderungen sind strukturell und erzeugen eine neue Frage:

* answer_set_key
* answer_set_version
* pruefbereich_id
* fachliche Bedeutungsänderung

Vorgehen:

1. Alte Frage → `aktiv = false`
2. Neue UUID erzeugen
3. Neue Frage einfügen
4. Versionseintrag speichern
5. Audit-Eintrag schreiben

---

# 6️⃣ Erlaubte Updates

Folgende Felder dürfen ohne neue UUID geändert werden:

* Rechtschreibung
* Beschreibung
* pflichtfeld
* negativ_bis
* position
* frage_translations

Diese Änderungen dürfen keine fachliche Bedeutung verändern.

---

# 7️⃣ Soft-Delete-Regel

Fragen dürfen niemals physisch gelöscht werden.

DELETE ist verboten.

Erlaubt ist ausschließlich:

```
aktiv = false
```

Begründung:

* Snapshot-Stabilität
* FK-Integrität
* Audit-Konsistenz
* Historische Deterministik

---

# 8️⃣ Prüfbereichwechsel

Ein Prüfbereichwechsel ist strukturell unzulässig.

Wenn eine Frage in einem anderen Prüfbereich benötigt wird:

→ Neue Frage erstellen.

Ein Kontext ist nicht übertragbar.

---

# 9️⃣ Systeminvarianten

Unzulässige Zustände:

* Eine Frage mit mehreren Prüfbereichen
* Frage ohne Prüfbereich
* Mehrfachzuweisung per Join-Tabelle
* canonical_hash ohne pruefbereich_id
* Identische aktive Frage innerhalb eines Prüfbereichs

---

# 🔟 Sicherheitsprinzip

Kontext-Trennung verhindert:

* Maßnahme-Leakage
* grouped-Verzerrung
* Snapshot-Kollision
* Audit-Mehrdeutigkeit
* Versionierungsfehler

---

# 1️⃣1️⃣ Executive Summary

KANIAN garantiert:

* Kontextgebundene Fragen
* Eindeutige UUID pro Prüfbereich
* Keine Mehrfachzuweisung
* Keine implizite Vererbung
* Idempotente Identität
* Soft-Delete-Sicherheit
* Auditierbarkeit
* Mandantenisolierung

---

# 🔐 Version

```
KANIAN_FRAGEN_REGLES_METIER_1.0
```

---

# 🎯 Ergebnis

Jetzt ist:

* Qualitätsradar-Governance 3.0 = System
* Fragen-Regeln = eigene Entität
* Verantwortlichkeiten getrennt
* Architektur klar

---

Wenn du willst, gehen wir jetzt in:

Phase 2 – Technische Umsetzung (sauber, risikoarm, schrittweise)

Sag einfach:

**„Umsetzung starten“**


