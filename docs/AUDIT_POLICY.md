# 🔐 AUDIT POLICY – Kanian

Version: 1.1
Status: Verbindlich
Gültig ab: sofort

Diese Richtlinie definiert die Anforderungen an das revisionssichere Business-Audit innerhalb der Kanian SaaS-Plattform.

Ziel ist die lückenlose, manipulationssichere und mandantenisolierte Nachvollziehbarkeit aller fachlich und sicherheitsrelevanten Aktionen.

Diese Policy gilt systemweit für alle Module und Mandanten.

---

# 1️⃣ Zielsetzung

Das Audit-System garantiert:

* Revisionssicherheit
* Manipulationsschutz
* Mandantenisolation
* Historische Nachvollziehbarkeit
* Beweisfähigkeit (Chain-of-Trust)
* Strukturintegrität

Audit ist kein Logging-System.
Audit ist eine fachliche Beweiskette.

---

# 2️⃣ Geltungsbereich

Auditpflichtig sind alle Aktionen mit fachlicher oder sicherheitsrelevanter Wirkung.

---

## 2.1 Statusänderungen

* Ticket-Status
* Maßnahme-Freigabe
* Session-Status
* Template-Freigabe
* Abschluss- oder Archivierungsstatus

Statusänderungen sind ausschließlich über Service-Logik erlaubt.

Direkte SQL-Statusmanipulation ist Governance-Verstoß.

---

## 2.2 Zuweisungen

* Ticket-Zuweisung
* Maßnahme-Verantwortlicher
* Rollenänderungen
* Prüfer-Zuweisungen
* Team-Zuordnung

---

## 2.3 Freigaben / Genehmigungen

* Review-Freigaben
* Maßnahmen-Freigaben
* Template-Aktivierung
* Session-Abschluss
* Ignore-Entscheidungen

---

## 2.4 Löschvorgänge

### Hard Delete

Physisches Löschen fachlicher Entitäten ist systemweit untersagt.

Beispiel:

* `begehungen_fragen` besitzt einen BEFORE DELETE Trigger.
* DELETE erzeugt eine Exception.

Hard Delete ist nur zulässig bei rein technischen Tabellen ohne Fachbezug.

---

### Soft Delete

Soft Delete (`aktiv = false`) ist:

* zulässig
* auditpflichtig
* historisch stabil

Soft Delete darf niemals Referenzen zerstören.

---

## 2.5 Relationale Verknüpfungen

Auditpflichtig sind Änderungen an Beziehungen:

* Frage ↔ Prüfbereich
* Maßnahme ↔ Session
* Ticket ↔ Objekt
* Template ↔ Frage
* Tenant-interne Zuordnungen

Relationale Integrität ist Teil der fachlichen Beweisführung.

---

# 3️⃣ Grundprinzipien

---

## 3.1 Tenant-Isolation

Jeder Audit-Eintrag enthält zwingend:

* `tenant_id`
* `tenant_slug`

Cross-Tenant-Audit-Abfragen sind technisch ausgeschlossen.

Ein fehlender tenant_id-Wert ist ein Systemfehler.

---

## 3.2 Unveränderbarkeit

Audit-Einträge:

* dürfen niemals geändert werden
* dürfen niemals gelöscht werden
* sind append-only

Die Tabelle `audit_log` besitzt keine UPDATE- oder DELETE-Endpunkte.

Audit darf niemals rückwirkend manipuliert werden.

---

## 3.3 Hash-Chain (Integritätsschutz)

Zur Sicherstellung der Manipulationssicherheit enthält jeder Eintrag:

* `hash` (SHA-256)
* `previous_hash`

Jeder Eintrag referenziert den Hash des vorherigen Eintrags.

Dies erzeugt eine kryptographische Nachweiskette (Chain-of-Trust).

Manipulation eines Eintrags würde:

* alle nachfolgenden Hashes invalidieren
* die Beweiskette zerstören

---

## 3.4 Business-Identity-Absicherung

Fachliche Entitäten besitzen eine technische Identitätssicherung.

Beispiel:

* `canonical_hash` bei begehungen_fragen
* UNIQUE WHERE aktiv = true

Audit muss dokumentieren:

* wenn fachliche Identität geändert wird
* wenn strukturelle Änderungen neue UUID erfordern

Eine Strukturänderung ohne neue UUID ist ein Governance-Verstoß.

---

## 3.5 Ticket-als-Wahrheit-Prinzip

Operativer Status wird ausschließlich aus `tickets.status` abgeleitet.

Eine Maßnahme ohne Ticket ist strukturell ungültig.

Audit muss enthalten:

* Ticket-Erstellung
* Ticket-Statuswechsel
* Verknüpfung Ticket ↔ Maßnahme

---

## 3.6 Snapshot-Invarianz

Sessions sind historisch unveränderlich.

Änderungen an:

* Frage
* AnswerSet
* Prüfbereich

dürfen bestehende Sessions nicht verändern.

Audit dokumentiert:

* strukturelle Frageänderung
* Deaktivierung
* Versionserstellung

---

## 3.7 grouped-System (Analytische Ebene)

grouped ist keine persistierte Entität.

Audit wird erzeugt bei:

* Maßnahme-Freigabe aus grouped
* Ignore-Entscheidung
* Ticket-Erstellung aus grouped

grouped selbst erzeugt keinen Status.

---

## 3.8 Zeitstandard

* Speicherung in UTC
* ISO 8601 Format
* Anzeige mandantenlokal (z. B. Europe/Berlin)

---

# 4️⃣ Technische Struktur

```sql
audit_log (
  id UUID PRIMARY KEY,
  timestamp TIMESTAMP NOT NULL,
  tenant_id UUID NOT NULL,
  tenant_slug VARCHAR(100) NOT NULL,
  action VARCHAR(100) NOT NULL,
  event_type VARCHAR(50) NOT NULL,
  user_id UUID NULL,
  user_label VARCHAR(255) NULL,
  module VARCHAR(100) NULL,
  url TEXT NULL,
  ip_address VARCHAR(100) NULL,
  before_state JSONB NULL,
  after_state JSONB NULL,
  details JSONB NULL,
  hash VARCHAR(64) NOT NULL,
  previous_hash VARCHAR(64) NOT NULL
)
```

---

# 5️⃣ Unzulässige Zustände (Audit-Verstoß)

Ein Audit-Fehler liegt vor, wenn:

* Status direkt per SQL geändert wurde
* Maßnahme ohne Ticket existiert
* Ticket ohne source_id existiert
* Strukturänderung ohne Versionierung erfolgt
* Physisches Löschen einer Fachentität möglich ist
* Mandantenisolierung verletzt wird
* Hash-Chain unterbrochen ist

---

# 6️⃣ Governance-Verpflichtung

Änderungen an:

* Statuslogik
* Strukturidentität (canonical_hash)
* Ticket-Kopplung
* grouped-Logik
* Soft-Delete-Mechanismen

erfordern:

1. Anpassung dieser Policy
2. Versionsanhebung
3. Regressionstest
4. Code-Review

---

# 7️⃣ Executive Summary

Kanian garantiert:

* Append-only Audit
* Kryptographische Integritätskette
* Mandantenisolierung
* Business-Identity-Absicherung
* Snapshot-Stabilität
* Soft-Delete-Sicherheit
* Ticket-basierte operative Wahrheit
* ISO-auditierbare Nachvollziehbarkeit

---

Wenn du willst, machen wir jetzt den letzten Schritt:

🔍 Integrity-Check-Service
→ der dir automatisch prüft:

* Duplikate aktiv?
* Maßnahme ohne Ticket?
* Ticket ohne source_id?
* grouped-Fehler?

Dann ist dein System nicht nur dokumentiert – sondern selbstüberwachend.
