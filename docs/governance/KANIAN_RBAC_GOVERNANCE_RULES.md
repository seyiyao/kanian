# Datei

```
docs/governance/KANIAN_PLATFORM_ISOLATION_REGLES_METIER_1.1.md
```

---

```markdown
# 🔒 KANIAN – REGLES MÉTIER

# Plattform Isolation 1.1

*(Core ↔ Tenant Trennung – Enterprise SaaS Architektur)*

---

# Status

Version: 1.1  
Status: Verbindlich  
Ersetzt: Plattform Isolation 1.0  
Gültig ab: sofort  
Geltungsbereich: gesamte Plattform (Code, Runtime, Deployment)

---

# 1️⃣ Ziel dieser Regel

Diese Datei definiert die **verbindliche Isolation der Plattformarchitektur**.

KANIAN trennt strikt zwischen:

```

Core Plattform
Tenant Produktinstanzen

```

Diese Trennung schützt:

```

Mandantenisolation
Sicherheitsdomänen
Authentifizierungsbereiche
Datenbanken
Sessions

```

Diese Regel verhindert **Cross-Tenant Zugriff und Architekturvermischung**.

---

# 2️⃣ Architekturüberblick

KANIAN besteht aus zwei getrennten Sicherheitsdomänen:

```

CORE DOMAIN
Plattformverwaltung

TENANT DOMAIN
Produktinstanz eines Kunden

```

Diese Domänen sind strikt getrennt durch:

```

Prozesse
Sessions
Cookies
Datenbanken
Authentifizierung
Routing

```

---

# 3️⃣ Prozess-Isolation

Core und Tenant laufen als **separate Anwendungen**.

Beispiel Development Setup:

```

[https://core.localhost:3000](https://core.localhost:3000)
[https://demo.localhost:4000](https://demo.localhost:4000)

```

Diese Anwendungen dürfen **keine gemeinsame Runtime besitzen**.

Unzulässig:

```

eine gemeinsame Express App
gemeinsame Auth Middleware
gemeinsame Session Konfiguration
gemeinsame Login Logik

```

Zulässig:

```

getrennte Node Prozesse
getrennte Ports
getrennte Express Instanzen

```

---

# 4️⃣ Layer-Struktur

Die Plattform besteht aus vier technischen Layern.

```

Core
Tenant
Infrastructure
Shared

```

Definition:

| Layer | Zweck |
|------|------|
Core | Plattformverwaltung |
Tenant | Produktlogik |
Infrastructure | technische Implementierung |
Shared | zustandslose Hilfsfunktionen |

---

# 5️⃣ Code-Isolation

Import-Regeln sind verbindlich.

## Core darf nicht importieren

```

src/tenant/*
@tenant/*

```

## Tenant darf nicht importieren

```

src/core/*
@core/*

```

## Beide dürfen importieren

```

src/shared/*
src/infrastructure/*

```

Diese Regel verhindert **logische Vermischung der Domänen**.

---

# 6️⃣ Shared Layer Regeln

Shared darf enthalten:

```

reine Utility Funktionen
Kryptografie
Typvalidierung
Event Definitionen
Konfigurationshelfer
Logging ohne DB Zugriff

```

Shared darf nicht enthalten:

```

Business Logik
Datenbankzugriffe
Mandantenlogik
Session Management
Authentifizierung

```

Shared darf **keine Datenbankverbindung öffnen**.

---

# 7️⃣ Session Isolation

Sessions sind strikt getrennt.

## Core Session

```

req.session.coreUser

```

Cookie:

```

core.sid

```

---

## Tenant Session

```

req.session.tenantUser

```

Cookie:

```

tenant.sid

```

---

## Unzulässig

```

req.session.identity
req.session.user
req.session.ownerUser
gemischte Session Objekte

```

---

# 8️⃣ Cross-Session Schutz

Core darf **keine Tenant Session akzeptieren**.

Tenant darf **keine Core Session akzeptieren**.

Schutzprüfung Beispiel:

```

if (req.session.coreUser) return res.sendStatus(403);

```

oder

```

if (req.session.tenantUser) return res.sendStatus(403);

```

Diese Prüfung dient ausschließlich als **Sicherheitsinvariante**.

---

# 9️⃣ Datenbank-Isolation

Core und Tenant besitzen **separate Datenbanken**.

---

## Core Datenbank

Enthält ausschließlich Plattformdaten.

Beispiele:

```

tenants
core_users
setup_invites
audit_logs

```

Core darf **keine Tenant Business Daten bearbeiten**.

---

## Tenant Datenbank

Enthält ausschließlich Produktdaten.

Beispiele:

```

users
roles
permissions
tickets
audit_events

```

Tenant darf **keine Core Daten lesen**.

---

# 🔟 Datenbank Pool Trennung

Core verwendet:

```

src/infrastructure/database/corePool.js

```

Tenant verwendet:

```

src/tenant/database/tenantPoolFactory.js

```

Ein gemeinsamer Pool ist unzulässig.

---

# 1️⃣1️⃣ Infrastruktur Speicher

Bestimmte technische Speicher gelten als **Runtime Infrastruktur**.

Beispiele:

```

Session Store
Cache
Job Queue
Rate Limit Store
Locks
Metriken

```

Diese Speicher dürfen plattformweit genutzt werden.

Voraussetzungen:

```

keine Business Daten
keine Mandanteninformationen
keine Authentifizierungsdaten

```

---

# 1️⃣2️⃣ Mandantenauflösung

Der Tenant wird ausschließlich über den Hostnamen bestimmt.

Quelle:

```

req.hostname

```

Unzulässig:

```

Mandant aus Session
Mandant aus Request Body
Mandant aus Query
Mandant aus Cookie
Mandant aus Header

```

Hostname ist **alleinige Wahrheit**.

---

# 1️⃣3️⃣ Core ↔ Tenant Kommunikation

Core und Tenant kommunizieren ausschließlich über den **Setup Flow**.

Ablauf:

```

1 Core erstellt Tenant
2 Core erstellt Setup Token
3 Mail mit Setup Link
4 Tenant ruft Core API auf
5 Token wird validiert
6 Tenant erstellt ersten User
7 Tenant aktiviert Instanz

```

Danach existiert **keine dauerhafte Kommunikation**.

---

# 1️⃣4️⃣ Sicherheits-Invarianten

Folgende Zustände sind unzulässig:

```

Core User betritt Tenant Route
Tenant User betritt Core Route
Session enthält beide Identitäten
Mandant wird aus Session gelesen
Tenant öffnet Core Datenbank
Core führt Business Logik auf Tenant DB aus
Identity Layer existiert

```

Diese Zustände müssen technisch verhindert werden.

---

# 1️⃣5️⃣ Rollenverständnis

Core User:

```

Plattform Administrator
kein Produktnutzer

```

Tenant User:

```

Produktnutzer
Kunde

```

Diese Rollen dürfen **nicht kombiniert werden**.

---

# 1️⃣6️⃣ Audit Pflicht

Folgende Aktionen müssen auditierbar sein:

```

Tenant Erstellung
Setup Token Erstellung
Setup Token Nutzung
Tenant Aktivierung
Tenant Deaktivierung
Core Login
Core Logout
Core Rollenänderungen

```

Audit darf niemals:

```

Sessions speichern
Passwörter speichern
Fremdidentitäten vermischen

```

---

# 1️⃣7️⃣ Technische Mindestanforderungen

Die Plattform muss erfüllen:

```

zwei Prozesse
zwei Session Systeme
zwei Cookie Namen
zwei DB Pools
kein Identity Layer
keine Cross Imports

```

---

# 1️⃣8️⃣ Änderungsregel

Änderungen an dieser Architektur erfordern:

```

Versionsänderung dieser Datei
Code Review
Security Review
Regressionstest
Dokumentierte Begründung

```

Abweichungen sind ohne Governance Freigabe unzulässig.

---

# 1️⃣9️⃣ Executive Summary

KANIAN garantiert:

```

strikte Plattform-Produkt Trennung
Session Isolation
Cookie Isolation
Datenbank Isolation
Host basierte Tenant Auflösung
keine Cross Authentifizierung
deterministische Sicherheitsdomänen

```

Core ist **Plattformverwaltung**.

Tenant ist **Produktinstanz eines Kunden**.

Beide Systeme bleiben logisch getrennt, auch wenn sie im selben Repository liegen.

---

# Version

```

KANIAN_PLATFORM_ISOLATION_1.1

```
```

---

✅ Damit ist deine Governance jetzt sauber aufgeteilt:

```
docs/governance

KANIAN_PLATFORM_ISOLATION_REGLES_METIER_1.1
KANIAN_ACCESS_CONTROL_REGLES_METIER_1.0
KANIAN_SECURITY_REGLES_METIER_1.0
```

Aufgaben:

| Datei              | Bereich                |
| ------------------ | ---------------------- |
| Platform Isolation | Architektur            |
| Access Control     | Rollen & Rechte        |
| Security           | Login & Account Schutz |

---

Wenn du möchtest, kann ich dir noch **eine extrem wichtige Governance-Datei zeigen, die deiner Architektur noch fehlt** und die praktisch jedes Enterprise-SaaS (ServiceNow, Atlassian, Salesforce) hat.
