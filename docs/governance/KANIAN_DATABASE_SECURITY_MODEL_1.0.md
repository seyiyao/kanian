# 📄 Neue Datei

```
docs/governance/KANIAN_DATABASE_SECURITY_MODEL_1.0.md
```

---

# 🔐 KANIAN – DATABASE SECURITY MODEL

*(PostgreSQL Rollen, Rechte und Mandanten-Isolation für SaaS-Betrieb)*

---

## Status

Verbindlich
Version: 1.0
Gültig ab: sofort
Geltungsbereich: gesamte Plattform

---

# 1️⃣ Ziel dieser Richtlinie

Diese Richtlinie definiert:

* das PostgreSQL-Rollenmodell
* Datenbankzugriffsregeln
* Mandanten-Isolation auf Datenbankebene
* Eigentumsregeln für Tabellen
* Rechtevergabe

Ziel ist eine deterministische, sichere und skalierbare SaaS-Architektur.

---

# 2️⃣ Datenbank-Topologie

KANIAN verwendet zwei Datenbankebenen.

```
CORE_DB
TENANT_DB
```

Beispiel:

```
kanian                ← Plattform
kanian_demo           ← Mandant
kanian_seniorenhof    ← Mandant
kanian_pflegezentrum  ← Mandant
```

Jeder Mandant besitzt eine eigene Datenbank.

---

# 3️⃣ Rollenmodell

KANIAN verwendet drei Rollenebenen.

---

# 3.1 PostgreSQL Administrator

```
postgres
```

Diese Rolle ist ausschließlich für:

* Installation
* Datenbankerstellung
* Benutzerverwaltung
* Backup
* Migration
* Wartung

zulässig.

Diese Rolle darf **niemals von der Anwendung verwendet werden.**

Unzulässig:

```
Application → postgres
```

---

# 3.2 Plattform-Datenbank-User

```
kanian_meta_user
```

Diese Rolle wird ausschließlich von der **Core-App** verwendet.

Zugriff ausschließlich auf:

```
CORE_DB
```

Beispiel:

```
kanian
```

---

## Plattformtabellen

```
tenants
setup_invites
setup_invite_logs
core_users
core_sessions
tenant_sessions
audit_log
audit_log_*
central_job_logs
tenant_provision_logs
migrations
```

---

## Erlaubte Operationen

```
SELECT
INSERT
UPDATE
DELETE
```

---

## Nicht erlaubt

```
Zugriff auf Tenant-Datenbanken
```

---

# 3.3 Tenant-Datenbank-User

Für jeden Mandanten existiert ein eigener User.

Beispiele:

```
kanian_demo_user
kanian_pflegeheim_user
kanian_seniorenhof_user
```

Dieser User darf ausschließlich seine eigene Datenbank verwenden.

Beispiel:

```
kanian_demo_user → kanian_demo
```

---

## Tenant Tabellen

```
users
roles
permissions
tickets
ticket_comments
uploads
notifications
teams
business tables
```

---

## Erlaubte Operationen

```
SELECT
INSERT
UPDATE
DELETE
```

---

## Nicht erlaubt

```
Zugriff auf CORE_DB
```

---

# 4️⃣ Tabellen-Eigentum

Tabellen gehören immer dem **Application-User** der jeweiligen Domäne.

---

## Core Tabellen

```
OWNER = kanian_meta_user
```

---

## Tenant Tabellen

```
OWNER = kanian_<tenant>_user
```

Beispiel:

```
OWNER = kanian_demo_user
```

---

## Nicht zulässig

```
OWNER = postgres
```

Begründung:

Der Tabellen-Owner besitzt automatisch vollständige Rechte.

Damit wird eine komplexe GRANT-Konfiguration vermieden.

---

# 5️⃣ Rechtevergabe

Alle Tabellenrechte werden über **Default Privileges** verwaltet.

Beispiel:

```
ALTER DEFAULT PRIVILEGES
IN SCHEMA public
GRANT SELECT, INSERT, UPDATE, DELETE
ON TABLES
TO kanian_meta_user;
```

Damit erhalten neu erzeugte Tabellen automatisch korrekte Rechte.

Manuelle GRANT-Operationen sind nur in Ausnahmefällen zulässig.

---

# 6️⃣ Datenbankzugriffsregeln

Die Anwendung verbindet sich ausschließlich mit dedizierten Rollen.

---

## Core App

```
CORE_DB
User: kanian_meta_user
```

---

## Tenant App

```
TENANT_DB
User: kanian_<tenant>_user
```

---

## Unzulässig

```
Tenant verbindet sich mit CORE_DB
```

```
Core verbindet sich mit Tenant DB für Business Logik
```

```
Gemeinsamer DB User für mehrere Tenants
```

---

# 7️⃣ Mandantenisolation

Mandantenisolation erfolgt auf drei Ebenen.

```
Host
Database
Application Context
```

---

## Isolationsebenen

```
Hostname → Tenant Routing
Database → Datenisolation
Application Context → Tenant-ID Enforcement
```

Alle drei Ebenen müssen gleichzeitig aktiv sein.

---

# 8️⃣ Audit-Datenbank

Audit wird ausschließlich im CORE_DB gespeichert.

Tabellen:

```
audit_log
audit_log_YYYY
```

Diese Tabellen gehören:

```
OWNER = kanian_meta_user
```

Tenant-User dürfen diese Tabellen nicht lesen.

---

# 9️⃣ Provisionierung neuer Mandanten

Der Provisionierungsprozess erstellt automatisch:

```
Database
Database User
Privileges
Tenant Record
```

Beispiel:

```
kanian_sonnenhof
kanian_sonnenhof_user
```

---

# 🔟 Sicherheitsprinzipien

KANIAN folgt folgenden Prinzipien:

```
Least Privilege
Isolation by Design
Tenant Segmentation
Auditability
Deterministic Access
```

---

# 1️⃣1️⃣ Verbotene Konfigurationen

Unzulässig sind:

```
Application verbindet sich als postgres
```

```
Tenant nutzt CORE_DB
```

```
Core nutzt Tenant DB für Produktlogik
```

```
Mehrere Tenants teilen sich einen DB User
```

---

# 1️⃣2️⃣ Executive Summary

KANIAN garantiert:

* getrennte Datenbanken pro Mandant
* getrennte DB-User pro Mandant
* Plattform-Audit in separater Datenbank
* deterministische Datenbankrechte
* keine Cross-Tenant-Zugriffe

Dieses Modell ermöglicht eine sichere und skalierbare SaaS-Plattform.

---

# Version

```
KANIAN_DATABASE_SECURITY_MODEL_1.0
```

---

💡 **Mein Rat:**
Deine Governance-Dokumentation ist schon sehr stark.

Die ideale Struktur für Kanian wäre langfristig:

```
docs/governance/

KANIAN_PLATFORM_ISOLATION_REGLES_METIER_1.1.md
KANIAN_DATABASE_SECURITY_MODEL_1.0.md
KANIAN_INTERNAL_API_SECURITY_1.0.md
KANIAN_AUDIT_POLICY_1.0.md
KANIAN_TENANT_PROVISIONING_POLICY_1.0.md
```

Das ist bereits **Enterprise-Level Governance**.

---

Wenn du möchtest, kann ich dir als nächsten Schritt auch eine **sehr wichtige Datei bauen**, die bei SaaS oft fehlt:

**KANIAN_TENANT_PROVISIONING_POLICY**

Das definiert exakt:

* wie neue Tenants erstellt werden
* DB-User
* Migration
* Rechte
* Setup-Flow

Das verhindert später sehr viele Produktionsprobleme.
