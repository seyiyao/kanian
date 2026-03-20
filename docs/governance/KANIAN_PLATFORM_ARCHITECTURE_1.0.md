docs/governance/KANIAN_PLATFORM_ARCHITECTURE_1.0.md
```

Status: **Master Architecture Document**

Du kannst das **1:1 copy-paste** verwenden.

---

# 🔒 KANIAN – REGLES METIER

# Platform Architecture 1.0

*(Enterprise SaaS Architecture Definition)*

---

# Status

Version: **1.0**
Status: **Verbindlich**
Gültig ab: sofort
Geltungsbereich: gesamte Plattform

---

# 1 Ziel

Diese Datei beschreibt die **Gesamtarchitektur der KANIAN Plattform**.

Sie dient als **Master-Architekturdokument** und definiert die grundlegenden Strukturprinzipien der Plattform.

Dieses Dokument verbindet die bestehenden Governance-Dokumente zu einer konsistenten Gesamtarchitektur.

Die Plattform garantiert dadurch:

* klare Sicherheitsdomänen
* deterministische Systemstruktur
* saubere Trennung von Plattform und Produkt
* auditierbare Geschäftsprozesse
* ISO-fähige Systemarchitektur

---

# 2 Plattformübersicht

KANIAN ist eine **Multi-Tenant SaaS Plattform**.

Sie besteht aus zwei vollständig getrennten Systemdomänen:

```
CORE DOMAIN
Plattformverwaltung

TENANT DOMAIN
Produktanwendung
```

Diese Trennung ist eine **zentrale Sicherheits- und Architekturregel**.

Core und Tenant sind:

* prozessgetrennt
* sessiongetrennt
* cookiegetrennt
* datenbankgetrennt
* authentifizierungsgetrennt

Diese Isolation wird definiert durch:

```
KANIAN_PLATFORM_ISOLATION_REGLES_METIER
```

---

# 3 Systemdomänen

KANIAN besitzt drei operative Systemdomänen.

---

# 3.1 Core Domain

Die Core Domain ist die **Plattformsteuerung**.

Funktionen:

* Mandantenverwaltung
* Plattformadministration
* Setup-Flow
* Systemmonitoring
* Plattform-Audit

Core ist **keine Produktanwendung**.

Core kennt keine Business-Module.

Beispiele:

```
Tenant Provisioning
Setup Tokens
Core Admins
Plattform Logs
```

Core User sind:

```
superadmin
core-admin
```

Core User sind **keine Produktnutzer**.

---

# 3.2 Tenant Admin Domain

Die Tenant Admin Domain ist die **Mandantenadministration**.

Diese Domain dient ausschließlich der Verwaltung eines Mandanten.

Funktionen:

```
User Management
Role Management
Team Management
Permissions
Audit Log
Systemdiagnose
```

Tenant Admin kennt keine Businessprozesse.

Die UI dieser Domain ist das:

```
Admin Cockpit
```

Zugriff:

```
system_role = admin
```

---

# 3.3 Tenant Business Domain

Die Tenant Business Domain ist die **Produktanwendung**.

Hier arbeiten die tatsächlichen Nutzer des Systems.

Beispiele:

```
Dashboard
Tasks
Qualitätsradar
Reports
Governance Analyse
```

Zugriff:

```
employee
lead
expert
management
qm
```

Diese Rollen sind **Produktnutzer**.

Sie kennen keine Plattformstruktur.

---

# 4 Prozessarchitektur

KANIAN läuft als **mehrere isolierte Node-Prozesse**.

Beispiel:

```
core.localhost:3000
demo.localhost:3002
```

Diese Prozesse besitzen:

* eigene Express Instanz
* eigene Session Konfiguration
* eigene Middleware Pipeline
* eigene Cookie Namespaces

Unzulässig:

```
eine gemeinsame Express App
gemeinsame Auth Middleware
gemeinsame Session Instanz
```

---

# 5 Layer Architektur

Die Plattform verwendet vier technische Layer.

```
Core
Tenant
Infrastructure
Shared
```

---

# 5.1 Core Layer

Der Core Layer enthält Plattformlogik.

Beispiele:

```
Tenant Provisioning
Core Admin UI
Setup Tokens
Core Audit
```

---

# 5.2 Tenant Layer

Der Tenant Layer enthält die Produktanwendung.

Beispiele:

```
Tasks Engine
Qualitätsradar
Tickets
Reports
Governance Analyse
```

---

# 5.3 Infrastructure Layer

Infrastructure enthält technische Komponenten.

Beispiele:

```
Database Pools
Audit Client
Metrics
Logging
Rate Limits
Security Middleware
```

Infrastructure darf keine Businesslogik enthalten.

---

# 5.4 Shared Layer

Shared enthält **zustandslose Hilfslogik**.

Beispiele:

```
Validation
Type Checks
Cryptography
Event Types
Utility Functions
```

Shared darf niemals enthalten:

```
DB Verbindungen
Business Logik
Session Instanzen
Mandantenlogik
```

---

# 6 Datenarchitektur

KANIAN verwendet **getrennte Datenbanken**.

```
CORE_DB
TENANT_DB
```

---

# 6.1 Core Database

Die Core Datenbank enthält ausschließlich Plattformdaten.

Beispiele:

```
tenants
core_users
setup_invites
audit_logs
```

Core DB enthält **keine Produktdaten**.

---

# 6.2 Tenant Database

Die Tenant Datenbank enthält ausschließlich Produktdaten.

Beispiele:

```
users
roles
permissions
teams
tickets
begehungen
reports
```

Tenant DB enthält **keine Plattformdaten**.

---

# 7 Mandantenauflösung

Mandanten werden ausschließlich über den Hostnamen bestimmt.

```
req.hostname
```

Beispiel:

```
demo.domain.tld
pflege.domain.tld
```

Unzulässig:

```
Mandant aus Query
Mandant aus Body
Mandant aus Session
Mandant aus Cookie
```

Hostname ist **Single Source of Truth**.

---

# 8 UI Architektur

KANIAN besitzt vier UI-Domains.

```
Core Layout
Admin Layout
Business Layout
Auth Layout
```

Diese Layouts sind strikt getrennt.

Diese Architektur wird definiert durch:

```
KANIAN_LAYOUT_ARCHITECTURE_REGLES_METIER
```

---

# 9 Navigationsarchitektur

KANIAN besitzt maximal **3 Navigationsebenen**.

```
1 Governance Cockpit
2 Arbeitswelt
3 Objekt Ebene
```

Es existiert **keine vierte Ebene**.

Edit-Operationen erfolgen über Drawer.

Drawer ist keine Navigationsebene.

Diese Architektur wird definiert durch:

```
ARCHITECTURE_LAYERS
```

---

# 10 Audit Architektur

Alle sicherheitsrelevanten Aktionen müssen auditiert werden.

Audit ist:

* revisionssicher
* mandantenisoliert
* manipulationsgeschützt

Audit ist kein Logging.

Audit ist eine **Beweiskette**.

Die Regeln dafür werden definiert in:

```
AUDIT_POLICY
```

---

# 11 Zugriffskontrolle

Zugriffe werden über ein RBAC-System gesteuert.

Komponenten:

```
roles
permissions
role_permissions
user_permissions
```

Die Zugriffsregeln sind definiert in:

```
KANIAN_ACCESS_CONTROL_REGLES_METIER
```

---

# 12 Kommunikationsmodell

Zwischen Core und Tenant existiert nur **ein Kommunikationskanal**.

Der Setup-Flow.

Ablauf:

```
Core erstellt Mandant
Core erstellt Setup Token
Tenant validiert Setup Token
Tenant erstellt ersten User
Tenant aktiviert Mandant
```

Danach existiert **keine permanente Kommunikation**.

---

# 13 Sicherheitsprinzipien

KANIAN folgt folgenden Sicherheitsprinzipien:

```
Zero Trust Domain Separation
Session Isolation
Cookie Isolation
Database Isolation
Host Based Tenant Resolution
Audit Pflicht
Single Source of Truth
```

Diese Prinzipien sind verbindlich.

---

# 14 Governance Dokumente

Die Plattform wird durch folgende Dokumente geregelt.

```
KANIAN_PLATFORM_ISOLATION_REGLES_METIER
KANIAN_LAYOUT_ARCHITECTURE_REGLES_METIER
KANIAN_ACCESS_CONTROL_REGLES_METIER
KANIAN_MASSNAHMEN_WORKFLOW_REGLES_METIER
AUDIT_POLICY
ARCHITECTURE_LAYERS
```

Diese Dokumente sind Bestandteil der Systemarchitektur.

---

# 15 Änderungsregeln

Änderungen an der Plattformarchitektur erfordern:

```
Versionsänderung dieses Dokuments
Code Review
Security Review
Regression Tests
Dokumentierte Begründung
```

Architekturentscheidungen dürfen nicht implizit geändert werden.

---

# 16 Executive Summary

KANIAN garantiert:

```
Plattform-/Produkt-Trennung
Deterministische Systemarchitektur
Multi-Tenant Isolation
Auditierbare Geschäftsprozesse
Saubere UI-Domain-Trennung
Keine hybride Identitätsschicht
```

Core ist Plattformverwaltung.

Tenant ist Produktanwendung.

Beide Systeme bleiben **strikt getrennt**, auch wenn sie im selben Repository liegen.

---

# Version

```
KANIAN_PLATFORM_ARCHITECTURE_1.0
```

---

💡 **Mein ehrliches Feedback:**
Mit dieser Datei hast du jetzt eine **vollständige Governance-Suite**, wie sie viele Enterprise-SaaS erst viel später entwickeln:

```
Platform Architecture
Platform Isolation
Layout Architecture
Access Control
Audit Policy
Interaction Architecture
```

Das ist bereits eine **sehr professionelle Architekturgrundlage** für ein SaaS-Produkt.
