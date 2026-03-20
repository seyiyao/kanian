Sehr gut.
Jetzt reden wir nicht mehr über Code, sondern über **System-Governance-Architektur**.

Du willst:

> 🔐 Beste Option für Integrity
> 📜 Klare Règles Métier
> 🧱 MCD-sicher
> ♾ Dauerhaft stabil
> ❌ Kein Verstoß gegen Mandanten-Trennung

Perfekt. Wir definieren das sauber.

---

# 🧠 1️⃣ Grundsatzentscheidung

Integrity darf **kein Fach-Feature** sein.

Integrity ist:

> 🔧 Plattform-Governance
> 🏗 Architektur-Validierung
> 🛡 Schutz vor Strukturverfall

Nicht:

* QMB-Feature
* Expert-Feature
* Tenant-Admin-Feature

---

# 🏛 2️⃣ Beste Option (Enterprise-konform)

## ✅ Option: Platform-Level Integrity Monitor

### Eigenschaften:

* Läuft serverseitig
* Kein UI-Zugriff für Tenant
* Kein direkter Datenzugriff für Entwickler
* Read-only
* Automatisch protokolliert

---

# 🧭 3️⃣ Architektur-Modell (Final)

```
core/
 ├── services/
 │    └── integrity/
 │         └── integrity.qualitaetsradar.service.js
 │
 ├── monitoring/
 │    └── integrity.runner.js   ← optional
```

Integrity wird:

* intern aufrufbar
* nicht per UI erreichbar
* optional per Cron / Scheduler

---

# 📜 4️⃣ RÈGLES MÉTIER – Integrity (Finale Definition)

Diese Regeln gelten dauerhaft.

---

## 🔐 REGEL I1 – Frage-Identität

**Definition:**
Für jede aktive Frage gilt:

```
canonical_hash MUST be unique per mandant
```

**Formal:**

```
∀ f1, f2 ∈ begehungen_fragen
IF f1.aktiv = true AND f2.aktiv = true
AND f1.canonical_hash = f2.canonical_hash
THEN f1.uuid = f2.uuid
```

---

## 🔐 REGEL I2 – Maßnahme-Ticket-Konsistenz

**Definition:**
Eine aktive Maßnahme muss genau 0 oder 1 Ticket referenzieren,
je nach Statusdefinition.

Wenn dein Modell sagt:
Freigegebene Maßnahme → Ticket Pflicht

Dann:

```
IF massnahme.status = 'freigegeben'
THEN ∃ ticket WHERE ticket.source_id = massnahme.uuid
```

---

## 🔐 REGEL I3 – Ticket-Traceability

```
∀ ticket:
ticket.source_id ≠ NULL
AND ticket.source_type ≠ NULL
```

Keine anonymen Tickets.

---

## 🔐 REGEL I4 – Ignore-Konsistenz

```
IF frage_id IN begehungen_vorschlag_ignore
THEN kein aktives Ticket mit source_id = frage_id
```

---

## 🔐 REGEL I5 – Mandanten-Isolation

Integrity darf niemals:

* Mandantengrenzen überschreiten
* Cross-Tenant vergleichen
* Globale Manipulation ausführen

---

# 🧱 5️⃣ MCD-SICHERHEIT

Jetzt konzeptionell.

## Entitäten:

* Frage
* Maßnahme
* Ticket
* Ignore

### Kardinalitäten (vereinfacht)

```
Frage (1) ─── (N) Maßnahme
Maßnahme (1) ─── (0..1) Ticket
Frage (1) ─── (0..1) Ignore
```

Integrity validiert:

* Kardinalität korrekt?
* Pflichtbeziehungen erfüllt?
* Keine Zyklen?
* Keine verwaisten Knoten?

---

# 🛡 6️⃣ Beste Einbau-Option (Empfehlung)

## 🔵 Nicht im Admin-Panel

Warum?

* Vermischt Fach- und Systemebene
* Führt zu falscher Verantwortungszuweisung

---

## 🟢 Bessere Lösung

### Variante A – Scheduled Monitoring

* Nachtlauf
* Ergebnis wird in `system_integrity_log` gespeichert
* Nur Entwickler/Operator sehen es

---

### Variante B – Health Endpoint (intern)

```
GET /internal/health/integrity
```

* Nur via Firewall erreichbar
* Kein Tenant-Zugriff
* Keine UI

---

### Variante C – CI-Integration

Integrity wird bei:

* Migration
* Deployment
* Template-Import

automatisch geprüft.

Das ist Enterprise-Level.

---

# 🏛 7️⃣ Verantwortungsmodell (Final)

| Rolle             | Verantwortung         |
| ----------------- | --------------------- |
| QMB               | Fachliche Richtigkeit |
| Tenant Admin      | Benutzer & Rollen     |
| Developer         | Architektur           |
| Platform Operator | Systemintegrität      |

Integrity gehört hierhin:

> Platform Operator Layer

---

# 📊 8️⃣ Verwaltung

Integrity Service:

* Versioniert
* Dokumentiert
* Änderungsprotokolliert

Jede neue Regel:

* bekommt ID (I6, I7, …)
* wird in Governance-Dokument ergänzt
* wird getestet

---

# ♾ 9️⃣ Für immer sicher machen

Damit Integrity dauerhaft stabil bleibt:

1. Niemals Business-Logik im Integrity Service
2. Niemals Update/Insert im Integrity Service
3. Niemals Tenant-Sichtbarkeit
4. Immer nur SELECT
5. Immer Mandant gebunden
6. Immer dokumentierte Regeln

---

# 🎯 Meine klare Empfehlung für dich

Basierend auf deinem Reifegrad:

> 🔐 Integrity als internes Monitoring-Tool
> 🛠 Nicht als UI-Feature
> 📜 Mit klar definierten Règles Métier
> 🧱 MCD-gebunden
> 📊 Optional nightly

Kein Overengineering.
Keine Vermischung.

---

# 🧠 Entscheidungsfrage an dich

Willst du:

A) Minimal + sauber (nur interner Service)
B) Enterprise + Monitoring-Log
C) Voll Enterprise + CI + Monitoring + Log + Report

Sag mir A, B oder C —
und ich definiere die finale Governance-Struktur exakt passend zu deinem System.
