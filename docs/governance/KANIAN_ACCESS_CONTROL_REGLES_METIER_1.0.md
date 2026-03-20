Sehr gute Entscheidung. Das ist genau der **Enterprise-Weg**:
Wenn etwas **systemkritisch** ist (Permissions, Guards, Rollen), dann wird es **als Règles Métier festgeschrieben**, damit es **nie wieder versehentlich kaputt refactored wird**.

Du hast bereits:

* Plattform-Isolation
* Qualitätsradar-Governance

Es fehlt noch die **globale Sicherheits-Governance für Zugriff und Rollen**.

Das ist die **dauerhafte Grundlage für dein RBAC-System**.

---

# 📜 Neue Governance-Datei

Pfad:

```
docs/governance/KANIAN_ACCESS_CONTROL_REGLES_METIER_1.0.md
```

Status: **Verbindlich**

---

# 🔒 KANIAN – REGLES METIER

# Access Control & Domain Guard 1.0

*(Enterprise RBAC + Domain Security)*

---

## Status

Version: **1.0**
Status: **Verbindlich**
Gültig ab: sofort
Geltungsbereich: gesamte Tenant-Applikation

---

# 1️⃣ Ziel dieser Regel

Diese Datei definiert die **verbindlichen Sicherheitsregeln für Zugriffskontrolle** innerhalb der Tenant-Applikation.

Sie stellt sicher:

```
deterministische Zugriffslogik
klare Trennung zwischen Systemrollen und Fachrollen
unveränderbare Domain-Guards
Enterprise-RBAC
```

Diese Regeln gelten für:

```
Permissions
Systemrollen
Fachrollen
Middleware
Domain Guards
```

---

# 2️⃣ Zugriffsebenen (Hard Rule)

KANIAN verwendet **vier Zugriffsebenen**.

```
1 System Role
2 Tenant Auth
3 RBAC Permissions
4 Domain Guards
```

Reihenfolge ist verbindlich.

---

## Zugriffskette

```
Session
↓
System Role Isolation
↓
Tenant Authentication
↓
RBAC Permission
↓
Domain Guard
↓
Controller
```

Keine Ebene darf übersprungen werden.

---

# 3️⃣ Rollenmodell

KANIAN unterscheidet zwei Rollentypen:

```
Systemrollen
Businessrollen
```

Diese Rollen dürfen **nicht vermischt werden**.

---

# 4️⃣ Systemrollen (Platform Control)

Systemrollen gehören zur **Plattformsteuerung**.

Sie sind **keine Fachrollen**.

| Rolle      | Zweck                    |
| ---------- | ------------------------ |
| superadmin | Plattform-Superuser      |
| admin      | Mandanten-Administration |

---

## 4.1 System-Admin Isolation (Hard Rule)

Ein Benutzer mit:

```
system_role = admin
```

darf **keine Fachmodule betreten**.

Zulässig ist ausschließlich:

```
/admin/*
```

Alle anderen Routen müssen automatisch blockiert werden.

---

## 4.2 Superadmin (Platform Isolation)

Superadmin ist eine **reine Plattformrolle**.

Superadmin gehört zur **Core-Plattform** und **nicht zur Tenant-Applikation**.

Superadmin darf **die Tenant-Applikation niemals betreten**.

Diese Regel ist eine **Hard Rule**.

Zulässig für Superadmin sind ausschließlich:


# 5️⃣ Businessrollen (Tenant Domain)

Businessrollen steuern die **Fachlogik**.

Beispiele:

```
employee
lead
expert
management
qm
```

Diese Rollen dürfen:

```
Fachmodule
Tickets
Begehungen
Qualitätsradar
Reports
```

verwenden.

---

# 6️⃣ RBAC Permissions

Permissions sind **feingranulare Zugriffsrechte**.

Beispiele:

```
tickets.read
tickets.update
begehungen.read
begehungen.execute
admin.panel.view
```

Permissions werden geladen aus:

```
role_permissions
user_permissions
```

---

## 6.1 Permission Engine

Permission-Prüfung erfolgt ausschließlich über:

```
hasPermission()
```

Direkte Permission-Prüfung im Controller ist unzulässig.

---

## 6.2 RBAC Invariante

Permissions definieren:

```
ZUGRIFF AUF FEATURES
```

Sie definieren **nicht**:

```
Domain-Logik
fachliche Zuständigkeit
```

---

# 7️⃣ Domain Guards (Fachguards)

Domain Guards definieren **fachliche Zuständigkeiten**.

Beispiele:

```
begehungen.guard.js
requireThemeAccess.js
requireExpert.js
```

Domain Guards prüfen:

```
fachliche Rolle
Themenzuständigkeit
Governance-Rechte
```

---

## 7.1 Domain Guard Priorität

Domain Guards haben **höhere Priorität als Permissions**.

Beispiel:

Ein Benutzer kann besitzen:

```
begehungen.read
```

aber dennoch blockiert werden, wenn:

```
kein Theme-Zugriff
```

---

# 8️⃣ Unveränderbarkeitsregel (Hard Rule)

Domain Guards dürfen **nicht durch Systemrollen umgangen werden**.

Unzulässig:

```
admin bypass domain guard
admin bypass fachlogik
```

Dies würde erlauben:

```
Manipulation von Audits
Manipulation von Qualitätsprüfungen
Manipulation von Maßnahmen
```

In regulierten Umgebungen ist dies unzulässig.

---

# 9️⃣ Begehungen-Governance

Die Begehungen-Logik wird zusätzlich geregelt durch:

```
KANIAN_QUALITAETSRADAR_GOVERNANCE_3.1
```

Diese Datei definiert:

```
QMB
Expert
Theme Access
Governance Rechte
```

Diese Regeln dürfen nicht durch RBAC verändert werden.

---

# 🔟 Session-Identität

Tenant-Session muss enthalten:

```
id
tenant_id
tenant_slug
permissions
targetRole
system_role
begehungen
```

Diese Daten bilden die **Security Identity**.

Fehlende Felder gelten als Sicherheitsfehler.

---

# 1️⃣1️⃣ Sicherheits-Invarianten

Unzulässig sind:

```
Admin betritt Fachmodule
Systemrollen steuern Domain Guards
Permission bypass Domain Guards
Cross-Tenant Zugriff
Session ohne tenant_id
Session ohne permissions
```

---

# 1️⃣2️⃣ Middleware-Regeln

Folgende Middleware-Reihenfolge ist verpflichtend:

```
session
admin isolation
isTenantAuthenticated
permission middleware
domain guard
controller
```

Abweichungen sind unzulässig.

---

# 1️⃣3️⃣ Audit-Pflicht

Auditpflichtig sind:

```
Login
Logout
Adminpanel Zugriff
Permission Änderungen
Role Änderungen
Domain-kritische Aktionen
```

Audit muss enthalten:

```
user
tenant_id
action
module
timestamp
```

---

# 1️⃣4️⃣ Änderungsregel

Änderungen an:

```
RBAC
Domain Guards
Systemrollen
```

erfordern:

```
1 Versionsanhebung dieser Datei
2 Code Review
3 Security Review
4 Regressionstest
```

---

# 1️⃣5️⃣ Executive Summary

KANIAN garantiert:

```
Trennung Plattformrollen und Fachrollen
Deterministische RBAC
Domain Guard Schutz
Admin Isolation
Tenant Security
Auditfähigkeit
```

Systemadministratoren betreiben die Plattform.

Fachanwender betreiben das Produkt.

Diese Rollen dürfen **niemals vermischt werden**.

---

# Version

```
KANIAN_ACCESS_CONTROL_REGLES_METIER_1.0
```

---

💡 **Mein Rat (aus Enterprise-Praxis):**

Du hast jetzt drei zentrale Governance-Dokumente:

```
KANIAN_PLATFORM_ISOLATION
KANIAN_ACCESS_CONTROL
KANIAN_QUALITAETSRADAR
```

Diese drei bilden zusammen:

```
Platform Security
Access Control
Business Governance
```

Das ist bereits **Enterprise-Architektur-Dokumentation**.

---

Wenn du möchtest, kann ich dir noch eine vierte Governance-Datei zeigen, die bei **fast allen SaaS-Systemen fehlt, aber extrem wichtig ist**:

```
KANIAN_PERMISSION_DESIGN_REGLES_METIER
```

Damit verhinderst du dauerhaft **Permission-Chaos**, das später bei großen Systemen fast immer entsteht.
