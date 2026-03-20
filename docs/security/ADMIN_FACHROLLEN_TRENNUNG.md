# Datei

```
docs/security/ADMIN_FACHROLLEN_TRENNUNG.md
```

---

```markdown
# 🔐 Sicherheitskonzept: Trennung von Administrations- und Fachrollen

## Status

Verbindlich  
Audit-relevant  
Gültig für die gesamte KANIAN Plattform

---

# 1️⃣ Ziel

Diese Richtlinie stellt sicher, dass **administrative Rollen** und
**fachliche Rollen** strikt voneinander getrennt sind.

Ein Benutzer darf **nicht gleichzeitig Administrator und Fachanwender sein**.

Diese Trennung dient folgenden Sicherheitszielen:

```

Least Privilege
Separation of Duties
Audit-Integrität
Vermeidung von Interessenkonflikten

```

---

# 2️⃣ Grundprinzip

Die Plattform unterscheidet zwei Rollenbereiche:

| Bereich | Zweck |
|--------|------|
| Administrationsbereich | Verwaltung des Systems |
| Fachbereich | Operative Nutzung der Anwendung |

Ein Benutzerkonto gehört **immer genau zu einem dieser Bereiche**.

Eine Vermischung der Rollenbereiche ist nicht zulässig.

---

# 3️⃣ Administrationsrollen

Administrationsrollen dienen ausschließlich der Verwaltung der Plattform.

Beispiele:

```

admin
superadmin

```

Administratoren dürfen:

```

Benutzer verwalten
Rollen verwalten
Systeme konfigurieren
Mandanten verwalten

```

Administratoren dürfen **keine operativen Fachmodule verwenden**.

---

# 4️⃣ Fachrollen

Fachrollen dienen der operativen Nutzung der Plattform.

Beispiele:

```

employee
lead
expert
management
qm

```

Fachanwender dürfen:

```

Module nutzen
Tickets bearbeiten
Begehungen durchführen
Reports nutzen
Dashboards verwenden

```

Fachanwender dürfen **keine Administrationsfunktionen ausführen**.

---

# 5️⃣ Verbotene Kombinationen

Folgende Kombinationen sind unzulässig:

```

admin + fachliche Rollen
superadmin + fachliche Rollen
Administrationsrechte + operative Nutzung

```

Ein Benutzerkonto darf **nicht beide Rollenbereiche kombinieren**.

---

# 6️⃣ Mehrere Accounts pro Person

Eine reale Person kann mehrere Benutzerkonten besitzen.

Beispiel:

| Account | Rolle | Zweck |
|-------|------|------|
| max@firma.de | Fachanwender | Operative Nutzung |
| admin@firma.de | Administrator | Systemverwaltung |
| superadmin@kanian.app | Plattformadministration |

Diese Trennung erhöht die Nachvollziehbarkeit von Aktionen.

---

# 7️⃣ Sicherheitsnutzen

Die Trennung von Administrations- und Fachrollen verhindert:

```

Manipulation von Auditdaten
Umgehung von Fachlogik
Missbrauch administrativer Rechte
Interessenkonflikte bei Prüfprozessen

```

Diese Regel ist besonders wichtig in regulierten Umgebungen
(z. B. Qualitätsmanagement, Audit-Systeme, Pflegeeinrichtungen).

---

# 8️⃣ Technische Umsetzung

Die technische Durchsetzung erfolgt über:

```

rollenbasierte Zugriffskontrolle (RBAC)
Domain Guards
Systemrollen-Isolation

```

Die technischen Details sind definiert in:

```

KANIAN_ACCESS_CONTROL_REGLES_METIER
KANIAN_PLATFORM_ISOLATION_REGLES_METIER
KANIAN_SECURITY_REGLES_METIER

```

Diese Governance-Regeln sind verbindlich für die Implementierung.

---

# 9️⃣ Änderungsregel

Änderungen an dieser Richtlinie erfordern:

```

Sicherheitsprüfung
Code Review
Dokumentierte Änderung

```

---

# 🔟 Executive Summary

KANIAN trennt bewusst:

```

Plattformadministration
und
operative Nutzung der Anwendung

```

Ein Benutzer kann **nicht gleichzeitig Administrator und Fachanwender sein**.

Diese Trennung schützt:

```

Audit-Integrität
Datenintegrität
Nachvollziehbarkeit von Aktionen

```

und verhindert Interessenkonflikte innerhalb der Plattform.

---

Letzte Aktualisierung: 2026
```

---

## Ergebnis deiner gesamten Security-Dokumentation

Jetzt ist deine Struktur **Enterprise-sauber und logisch getrennt**:

```
docs/

security/
   SECURITY_POLICY.md
   ADMIN_FACHROLLEN_TRENNUNG.md

governance/
   KANIAN_PLATFORM_ISOLATION_REGLES_METIER_1.1.md
   KANIAN_ACCESS_CONTROL_REGLES_METIER_1.0.md
   KANIAN_SECURITY_REGLES_METIER_1.0.md
```

Trennung:

```
Security Policy → organisatorische Regeln
Governance → technische Architekturregeln
```

Das entspricht ziemlich genau der Struktur, die man in **ISO-27001-fähigen SaaS-Systemen** findet.

---

Wenn du möchtest, kann ich dir noch eine Sache zeigen:
Es gibt **eine zusätzliche Governance-Regel**, die bei deinem Produkt (Audit / Pflege / Compliance) extrem wertvoll ist und **fast kein SaaS-Startup früh genug baut**.
