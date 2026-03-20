docs/governance/KANIAN_PLATFORM_ISOLATION_REGLES_METIER_1.1.md
```

---

# 🔒 KANIAN – REGLES MÉTIER

# Plattform-Isolation 1.1

*(Core ↔ Tenant Trennung – Enterprise Hardened, Deterministisch, Auditfähig)*

---

## Status

Verbindlich
Version: 1.1
Ersetzt: 1.0
Gültig ab: sofort
Geltungsbereich: gesamte Plattform (Code, Runtime, Deployment)

---

# 1️⃣ Grundprinzip

KANIAN besteht aus zwei strikt getrennten Sicherheitsdomänen:

1. **Core-App (Plattform-Ebene)**
2. **Tenant-App (Produkt-Ebene)**

Diese Domänen sind:

* logisch getrennt
* session-getrennt
* cookie-getrennt
* datenbank-getrennt
* authentifizierungs-getrennt
* prozess-getrennt

Es existiert **keine hybride Identitätsschicht**.
Eine frühere „identity“-Ebene ist vollständig entfernt.

---

# 2️⃣ Architektur-Topologie

## 2.1 Prozesse

Core und Tenant laufen als:

* getrennte Express-Instanzen
* getrennte Node-Prozesse
* getrennte Ports
* getrennte Session-Stores

Beispiel (Development):

```
https://core.localhost:3000
https://demo.localhost:4000
```

Unzulässig:

* Eine gemeinsame Express-App
* Eine gemeinsame Routing-Instanz
* Eine gemeinsame Session-Konfiguration
* Gemeinsame Middleware-Instanzen für Auth

---

## 2.2 Layer-Struktur

Die Plattform besteht aus vier technischen Layern:

1. Core (Business Plattform)
2. Tenant (Business Produkt)
3. Infrastructure (Technik-Layer)
4. Shared (zustandslose Hilfslogik)

---

## 2.3 Code-Isolation

### Core darf nicht importieren:

```
src/tenant/*
@tenant/*
```

### Tenant darf nicht importieren:

```
src/core/*
@core/*
```

### Beide dürfen importieren:

```
src/shared/*
src/infrastructure/*
```

---

## 2.4 Shared-Regel

Shared darf enthalten:

* Reine, zustandslose Utilities
* Kryptografie
* Typ-Prüfungen
* Event-Typen
* Validierung
* Logging ohne DB-Zugriff
* Konfigurations-Helfer
* Pool-Factory-Helfer (ohne konkrete DB-Instanz)

Shared darf nicht enthalten:

* Konkrete DB-Verbindungen
* Pool-Instanzen
* SQL-Statements
* Auth-Domänen
* Mandantenlogik
* Setup-Logik
* Business-Regeln
* Session-Instanzen

Shared darf **keine konkrete Datenbankinstanz öffnen**.

---

# 3️⃣ Session-Isolation

## 3.1 Separate Cookies

Core:

```
name: core.sid
domain: core.domain.tld
```

Tenant:

```
name: tenant.sid
domain: *.domain.tld
```

Die Cookie-Namen dürfen niemals identisch sein.

---

## 3.2 Separate Session-Objekte

Core verwendet ausschließlich:

```
req.session.coreUser
```

Tenant verwendet ausschließlich:

```
req.session.tenantUser
```

Unzulässig:

* req.session.tenantUser
* req.session.identity
* req.session.ownerUser
* Mischstrukturen
* Gemeinsame Session-Keys

---

## 3.3 Cross-Identitäts-Verbot

Unzulässig:

* Core prüft tenantUser
* Tenant prüft coreUser
* Core akzeptiert Tenant-Session
* Tenant akzeptiert Core-Session

Zulässig ist ausschließlich eine defensive Invarianten-Prüfung:

```js
if (req.session.coreUser) return res.sendStatus(403);
```

oder

```js
if (req.session.tenantUser) return res.sendStatus(403);
```

Diese dient ausschließlich der Schutzprüfung.

---

# 4️⃣ Datenbank-Isolation

## 4.1 Core

Core darf ausschließlich:

* Meta-DB verwenden
* tenants verwalten
* setup_invites verwalten
* core_users verwalten
* global audit führen

Core darf Tenant-Datenbanken **nicht im Rahmen regulärer Geschäftslogik öffnen**.

Technische Provisionierungs- oder Wartungsoperationen sind zulässig,
sofern sie:

* außerhalb der Produktdomäne stattfinden
* keine Business-Logik ausführen
* keine Tenant-User manipulieren

---

## 4.2 Tenant

Tenant darf ausschließlich:

* Eigene Mandanten-DB öffnen

Tenant darf niemals:

* Meta-DB lesen
* corePool importieren
* tenants-Tabelle lesen
* Plattform-User prüfen

---

## 4.3 Pool-Trennung

Core:

```
src/infrastructure/database/corePool.js
```

Tenant:

```
src/tenant/database/tenantPoolFactory.js
```

Es existiert kein Shared-Pool.

---


# 4.4 Infrastruktur-Speicher (Runtime Storage)

Bestimmte technische Speicher dürfen plattformweit verwendet werden,
sofern sie **ausschließlich Infrastruktur-Zwecken dienen** und keine Business-Daten enthalten.

Diese Speicher gehören zur **Runtime-Infrastruktur** der Plattform und sind kein Teil der Core- oder Tenant-Domäne.

Beispiele:

```
Session-Store
Job-Queue
Cache
Rate-Limit-Speicher
Metriken
Locks
```

Diese Speicher dürfen von Core und Tenant verwendet werden, sofern sie:

* keine Business-Daten enthalten
* keine Identitätsdomänen vermischen
* keine Mandanteninformationen offenlegen
* ausschließlich Runtime-Zustände speichern

---

# Beispiel: Session-Speicher

Session-Daten gelten als **Infrastruktur-Zustand**, nicht als Business-Daten.

Eine zentrale Session-Tabelle ist daher zulässig.

Beispiel:

```
tenant_sessions
core_sessions
```

Diese Tabellen enthalten ausschließlich:

```
sid
sess
expire
```

und dürfen keine Geschäftslogik oder Produktdaten enthalten.

---

# Unzulässig bleibt

Tenant darf weiterhin **keine Core-Business-Daten lesen**.

Unzulässig sind Zugriffe auf:

```
tenants
core_users
setup_invites
audit_logs
```

---

# Ergebnis

Damit ist deine Architektur vollständig konsistent:

```
CORE_DB
   tenants
   core_users
   audit_logs
   core_sessions
   tenant_sessions  ← Infrastruktur

TENANT_DB
   users
   roles
   permissions
   tickets
   business tables
```

---

# Warum das wichtig ist

Ohne diese Klarstellung könnte ein Entwickler später denken:

> „Sessions dürfen nicht in CORE_DB liegen.“

Dann würden Leute anfangen:

```
tenant1_sessions
tenant2_sessions
tenant3_sessions
```

zu bauen – das wäre **eine schlechte SaaS-Architektur**.


# 5️⃣ Mandantenauflösung

Mandant wird ausschließlich über:

```
req.hostname
```

bestimmt.

Unzulässig:

* Mandant aus Session
* Mandant aus Body
* Mandant aus Query
* Mandant aus Cookie
* Mandant aus Header
* X-Forwarded-Host

Reverse Proxy darf Host nicht manipulieren.

Hostname ist alleinige Wahrheit.

---

# 6️⃣ Kommunikationsregel

Zwischen Core und Tenant existiert genau ein Kommunikationskanal:

## Setup-/Onboarding-Flow

Ablauf:

1. Core erstellt Mandant
2. Core erzeugt Setup-Token
3. Core sendet Mail mit Setup-Link
4. Tenant ruft Core auf:

```
POST /api/internal/setup/verify
```

5. Token wird einmalig verbraucht
6. Tenant erstellt ersten User
7. Tenant ruft:

```
POST /api/internal/setup/activate
```

8. Core aktiviert Tenant

Danach:

* Keine weitere direkte Kommunikation
* Kein Core-DB Zugriff aus Tenant
* Kein permanenter Inter-Service-Kanal

---

# 7️⃣ Sicherheits-Invarianten

Unzulässig:

* Core-User betritt Tenant-Route
* Tenant-User betritt Core-Route
* Eine Session enthält beide Identitäten
* Cookie-Namen sind identisch
* Mandant wird aus Session gelesen
* Core öffnet Tenant-DB (Business-Kontext)
* Tenant öffnet Meta-DB
* Setup-Token mehrfach nutzbar
* Identity-Layer existiert

---

# 8️⃣ Rollenverständnis

Core-User:

> Plattform-Administrator
> Kein Produktnutzer
> Kein Kunde

Tenant-User:

> Kunde
> Produktnutzer
> Kennt Plattform nicht

Diese Rollen sind nicht kombinierbar innerhalb einer Session.

---

# 9️⃣ Audit-Pflicht

Auditpflichtig sind:

* Mandanten-Erstellung
* Setup-Token-Erstellung
* Setup-Token-Verbrauch
* Tenant-Aktivierung
* Tenant-Deaktivierung
* Core-Login
* Core-Logout
* Core-Rollenänderungen

Audit darf niemals:

* Session-Daten übertragen
* Fremd-Identitäten speichern
* Auth-Kontexte mischen

---

# 🔟 Technische Mindestanforderungen

* Zwei Prozesse
* Zwei Session-Stores
* Zwei Cookie-Namen
* Zwei DB-Pools
* Kein identity-Layer
* Kein Cross-Import
* Setup als einziger Core↔Tenant Kanal

---

# 1️⃣1️⃣ Änderungsregel

Änderungen an dieser Trennung erfordern:

1. Versionsanhebung dieser Datei
2. Code-Review
3. Sicherheitsprüfung
4. Regressionstest
5. Dokumentierte Begründung

Keine Abweichung ohne dokumentierte Freigabe.

---

# 1️⃣2️⃣ Executive Summary

KANIAN garantiert:

* Strikte Plattform-/Produkt-Trennung
* Session-Isolation
* Cookie-Isolation
* Datenbank-Isolation
* Host-basierte Mandantenauflösung
* Keine Cross-Authentifizierung
* Deterministische Sicherheitsdomänen
* Keine hybride Identitätsschicht

Core ist Verwaltungssoftware.
Tenant ist Produkt.

Beide sind logisch getrennt – auch wenn sie im selben Repository liegen.

---

# 🔐 Version

```
KANIAN_PLATFORM_ISOLATION_1.1
```

---

Wenn du willst, gehen wir als Nächstes zu:

👉 **PLATFORM_ISOLATION_2.0 – Zero Trust Internal API (HMAC, Nonce, Replay-Schutz, TTL, Idempotenz)**
