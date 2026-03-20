Perfekt — dann erweitern wir deine Governance sauber.
Du hast bereits **Plattform-Isolation 1.1**.

Jetzt ergänzen wir **die zweite notwendige Regel** für Enterprise-Stabilität:

> 🔐 **BOOTSTRAP RÈGLES MÉTIER**

Diese regelt **Runtime-Initialisierung** von Core und Tenant.

Damit wird verhindert, dass bei Umbauten wieder Middleware-Chaos entsteht.

---

# 📄 Neue Governance-Datei

```
docs/governance/KANIAN_BOOTSTRAP_RUNTIME_REGLES_METIER_1.0.md
```

---

# 🔒 KANIAN – RÈGLES MÉTIER

# Bootstrap Runtime 1.0

*(Express Runtime-Initialisierung – deterministisch, sicher, isolation-konform)*

---

# Status

Verbindlich
Version: 1.0
Gültig ab: sofort
Gilt für: Core-App und Tenant-App

---

# 1️⃣ Ziel dieser Regel

Diese Regel definiert die **verbindliche Initialisierungsstruktur** der Plattform.

Sie stellt sicher, dass:

* Middleware deterministisch ausgeführt wird
* Sicherheitskontexte immer korrekt initialisiert sind
* Multi-Tenant-Isolation eingehalten wird
* Request-Lifecycle reproduzierbar ist
* Refactorings keine Sicherheitsverletzungen verursachen

Diese Regel ergänzt:

```
KANIAN_PLATFORM_ISOLATION_1.1
```

---

# 2️⃣ Grundprinzip

Express arbeitet als **lineare Pipeline**.

Middleware wird strikt in der Reihenfolge ausgeführt, in der sie registriert wurde.

Die Reihenfolge ist daher ein:

> 🔐 Sicherheitsvertrag

Eine falsche Reihenfolge kann:

* Tenant-Isolation verletzen
* Session-Leak verursachen
* Auth-Bypass ermöglichen
* Doppel-Responses erzeugen
* Runtime-Fehler auslösen

---

# 3️⃣ Verbindliche Runtime-Layer

Die Plattform verwendet folgende Runtime-Layer:

```
1 Security Layer
2 Logging Layer
3 Context Layer
4 Database Layer
5 Session Layer
6 UX Layer
7 Authorization Layer
8 Application Routes
9 NotFound Handler
10 Global Error Handler
```

Diese Reihenfolge ist verpflichtend.

---

# 4️⃣ Security Layer

Der Security-Layer initialisiert grundlegende HTTP-Schutzmechanismen.

Beispiele:

* Helmet
* CSP
* Referrer Policy
* Cross-Origin Policy
* HTTP Security Header

Security-Middleware muss **immer zuerst geladen werden**.

Unzulässig:

* Business-Routes vor Security
* Session vor Security

---

# 5️⃣ Logging Layer

Der Logging-Layer dient der Observability.

Beispiele:

* Request-Logging
* Performance-Tracing
* Correlation-ID

Logging darf **keine Business-Logik enthalten**.

---

# 6️⃣ Context Layer

Der Context-Layer bestimmt den Kontext der Anfrage.

Tenant-App:

```
detectTenant.middleware
```

Core-App:

```
coreContext.middleware
```

Dieser Layer ist verantwortlich für:

* Tenant-Slug
* Plattformkontext
* Request-Metadaten

Business-Logik ist hier unzulässig.

---

# 7️⃣ Database Layer

Der Database-Layer stellt den DB-Kontext bereit.

Tenant-App:

```
tenantDb.middleware
```

Core-App:

```
coreDb.middleware
```

Dieser Layer:

* öffnet DB-Verbindungen
* setzt Kontextvariablen
* registriert Cleanup-Handler

Unzulässig:

* DB-Operationen ohne Context-Layer
* Business-Queries im Middleware-Code

---

# 8️⃣ Session Layer

Der Session-Layer initialisiert Sessions.

Beispiele:

```
buildSession()
```

Sessions dürfen nur initialisiert werden, nachdem:

* Context-Layer aktiv ist
* Database-Layer aktiv ist

Dies verhindert Cross-Tenant-Session-Leaks.

---

# 9️⃣ UX Layer

Der UX-Layer stellt Benutzer-bezogene Middleware bereit.

Beispiele:

* Flash Messages
* CSRF Protection
* Template Locals

Diese Layer dürfen keine Sicherheitsentscheidungen treffen.

---

# 🔟 Authorization Layer

Der Authorization-Layer prüft Zugriffsrechte.

Beispiele:

```
injectHasPermission
isTenantAuthenticated
isCoreAuthenticated
```

Dieser Layer darf nur arbeiten, wenn:

* Session existiert
* Context existiert
* DB existiert

---

# 1️⃣1️⃣ Application Routes

Hier befinden sich die Business-Routen.

Beispiele:

```
auth.routes
profile.routes
tenant.routes
core.routes
```

Business-Logik darf **ausschließlich hier stattfinden**.

Unzulässig:

* Business-Logik in Middleware
* Business-Logik im Context-Layer

---

# 1️⃣2️⃣ NotFound Handler

Der NotFound-Handler verarbeitet nicht erkannte Routen.

Beispiel:

```
404 render
```

Dieser Handler muss prüfen:

```
if (res.headersSent)
```

---

# 1️⃣3️⃣ Global Error Handler

Der Error-Handler ist die letzte Instanz der Pipeline.

Beispiele:

* Fehler-Logging
* Audit
* sichere Fehlerdarstellung

Der Error-Handler darf niemals:

* Business-Logik ausführen
* neue Sessions erzeugen
* DB-Operationen ohne Kontext ausführen

---

# 1️⃣4️⃣ Deterministische Bootstrap-Implementierung

Die Runtime-Initialisierung erfolgt über eine zentrale Bootstrap-Datei.

Beispiel:

```
app-tenant/bootstrap.runtime.js
```

oder

```
app-core/bootstrap.runtime.js
```

Diese Datei registriert die Middleware in der korrekten Reihenfolge.

---

# Beispielstruktur

```
app.use(security)
app.use(logging)

app.use(context)

app.use(database)

app.use(session)

app.use(ux)

app.use(authorization)

app.use(routes)

app.use(notFound)

app.use(errorHandler)
```

---

# 1️⃣5️⃣ Unzulässige Muster

Unzulässig sind:

* Dynamische Middleware-Registrierung
* Autoload von Middleware
* Reihenfolgeänderung zur Laufzeit
* Business-Logik im Bootstrap
* DB-Queries im Context-Layer

---

# 1️⃣6️⃣ Änderungsregel

Änderungen an der Runtime-Reihenfolge erfordern:

1 Versionsanhebung dieser Datei
2 Architektur-Review
3 Security-Review
4 Regressionstest

---

# 1️⃣7️⃣ Executive Summary

KANIAN garantiert durch diese Regel:

* deterministische Express-Pipeline
* stabile Runtime-Initialisierung
* saubere Tenant-Isolation
* reproduzierbares Request-Lifecycle
* sichere Middleware-Reihenfolge

Diese Regel verhindert Architektur-Drift bei Refactorings.

---

# 🔐 Version

```
KANIAN_BOOTSTRAP_RUNTIME_1.0
```

---

# Wichtig für dein Projekt

Mit diesen **zwei Regeln zusammen** hast du jetzt eine sehr starke Governance:

1️⃣ `KANIAN_PLATFORM_ISOLATION_1.1`
2️⃣ `KANIAN_BOOTSTRAP_RUNTIME_1.0`

Damit sind:

* Core ↔ Tenant Isolation geregelt
* Runtime-Initialisierung geregelt
* Middleware-Reihenfolge geregelt
* Refactoring-Risiken reduziert

Das ist **wirklich Enterprise-Level Architektur-Governance**.

---

Wenn du willst, kann ich dir als nächsten Schritt noch eine dritte Regel erstellen, die fast jedes große SaaS hat:

> 🔐 **KANIAN_SECURITY_INVARIANTS_REGLES_METIER**

Die würde definieren:

* Auth-Flows
* Login-Invarianten
* Session-Rotation
* CSRF-Pflicht
* Rate-Limit-Regeln

Das wäre der nächste Schritt Richtung **Enterprise Security Baseline**.
