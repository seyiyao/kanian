Perfekt — dann erstellen wir jetzt die **vollständige Enterprise-Richtlinie für Restore / Recovery**, passend zu deinen bereits vorhandenen Governance-Dokumenten.

Diese Datei ergänzt:

* `KANIAN_PLATFORM_ISOLATION_REGLES_METIER_1.1`
* `KANIAN_DATABASE_SECURITY_MODEL_1.0`
* `KANIAN_BACKUP_POLICY_1.0`

und definiert **verbindlich**, wie ein Mandant oder die gesamte Plattform wiederhergestellt wird.

Sie gehört hierhin:

```text
C:\projects\kanian\docs\governance\KANIAN_RESTORE_PROCEDURE_1.0.md
```

---

# 🔐 KANIAN – REGLES MÉTIER

# Restore & Disaster Recovery Procedure 1.0

*(Multi-Tenant SaaS – Plattform-Wiederherstellung)*

---

# Status

Verbindlich
Version: 1.0
Gültig ab: sofort
Geltungsbereich: gesamte Plattform (Core + Tenant Infrastruktur)

---

# 1️⃣ Ziel dieser Richtlinie

Diese Richtlinie definiert verbindlich:

* Wiederherstellung einzelner Mandanten
* Wiederherstellung der Plattform
* Disaster-Recovery-Prozesse
* Restore-Tests
* Verantwortlichkeiten

Ziel ist sicherzustellen, dass **alle Daten der Plattform deterministisch wiederhergestellt werden können**.

---

# 2️⃣ Grundprinzip

KANIAN folgt dem Prinzip:

```
Restore must always be possible
```

Ein Backup gilt nur als gültig, wenn:

```
Restore erfolgreich durchgeführt werden kann.
```

---

# 3️⃣ Restore-Typen

KANIAN unterstützt drei Wiederherstellungsarten.

---

## 3.1 Tenant Restore

Wiederherstellung eines einzelnen Mandanten.

Beispiel:

```
Tenant: demo
Database: kanian_demo
```

Gründe:

```
Fehlerhafte Migration
Datenkorruption
Mandantenfehler
Kundenanfrage
```

---

## 3.2 Core Restore

Wiederherstellung der Plattform-Datenbank.

Beispiel:

```
Database: kanian_core
```

Gründe:

```
Systemfehler
Audit-Datenverlust
Konfigurationsfehler
```

---

## 3.3 Full Platform Restore

Wiederherstellung aller Datenbanken.

```
kanian_core
kanian_<tenant>
```

Gründe:

```
Serververlust
Datacenter-Ausfall
Ransomware
Hardwaredefekt
```

---

# 4️⃣ Backup-Quelle

Backups befinden sich standardmäßig unter:

```
C:\KANIAN_Backups
```

Struktur:

```
core/
tenant/<slug>/
logs/
```

Beispiel:

```
C:\KANIAN_Backups

core/
    kanian_core_2026-03-07.dump

tenant/
    demo/
        kanian_demo_2026-03-07.dump

logs/
    backup_2026-03-07.log
```

---

# 5️⃣ Tenant Restore – Verfahren

Beispiel:

```
Tenant: demo
Database: kanian_demo
Backup: kanian_demo_2026-03-07.dump
```

---

## Schritt 1 – Anwendung stoppen

Die Tenant-Applikation muss gestoppt werden.

Beispiel:

```
pm2 stop tenant
```

oder

```
systemctl stop kanian-tenant
```

---

## Schritt 2 – Datenbank löschen

Die bestehende Datenbank wird entfernt.

Beispiel:

```sql
DROP DATABASE kanian_demo;
```

---

## Schritt 3 – Datenbank neu erstellen

```sql
CREATE DATABASE kanian_demo;
```

---

## Schritt 4 – Restore durchführen

```bash
pg_restore \
  -U postgres \
  -d kanian_demo \
  C:\KANIAN_Backups\tenant\demo\kanian_demo_2026-03-07.dump
```

---

## Schritt 5 – Anwendung starten

```
pm2 start tenant
```

oder

```
systemctl start kanian-tenant
```

---

# 6️⃣ Core Restore – Verfahren

Beispiel:

```
Database: kanian_core
Backup: kanian_core_2026-03-07.dump
```

---

## Schritt 1 – Core App stoppen

```
pm2 stop core
```

---

## Schritt 2 – Datenbank löschen

```sql
DROP DATABASE kanian_core;
```

---

## Schritt 3 – Datenbank neu erstellen

```sql
CREATE DATABASE kanian_core;
```

---

## Schritt 4 – Restore durchführen

```bash
pg_restore \
  -U postgres \
  -d kanian_core \
  C:\KANIAN_Backups\core\kanian_core_2026-03-07.dump
```

---

## Schritt 5 – Core App starten

```
pm2 start core
```

---

# 7️⃣ Full Platform Restore

Falls der gesamte Server verloren geht:

---

## Schritt 1 – PostgreSQL installieren

---

## Schritt 2 – Datenbanken erstellen

```sql
CREATE DATABASE kanian_core;
```

Für jeden Mandanten:

```sql
CREATE DATABASE kanian_demo;
CREATE DATABASE kanian_sonnenhof;
```

---

## Schritt 3 – Core Restore

```
pg_restore -d kanian_core core_backup.dump
```

---

## Schritt 4 – Tenant Restore

```
pg_restore -d kanian_demo demo_backup.dump
```

---

## Schritt 5 – Applikation starten

```
pm2 start ecosystem.config.js
```

---

# 8️⃣ Restore-Tests

Restore muss regelmäßig getestet werden.

Minimalanforderung:

```
1 Restore-Test pro Monat
```

Testumgebung:

```
Staging Server
```

Ziel:

```
Sicherstellen, dass Backups verwendbar sind.
```

---

# 9️⃣ Disaster Recovery Zeitziele

KANIAN definiert folgende Zielwerte.

---

## RTO – Recovery Time Objective

Zeit bis System wieder verfügbar ist.

```
Ziel: < 60 Minuten
```

---

## RPO – Recovery Point Objective

Maximaler Datenverlust.

```
Ziel: < 24 Stunden
```

Bei Daily Backups.

---

# 🔟 Sicherheitsregeln

Restore darf nur durchgeführt werden von:

```
Plattform Administrator
```

Restore darf niemals erfolgen durch:

```
Tenant User
```

---

# 1️⃣1️⃣ Auditpflicht

Restore-Operationen müssen protokolliert werden.

Audit muss enthalten:

```
Zeitpunkt
Betroffener Tenant
Restore-Quelle
Verantwortlicher Administrator
```

Diese Logs gehören in:

```
CORE_DB.audit_log
```

---

# 1️⃣2️⃣ Verbotene Aktionen

Unzulässig sind:

```
Restore ohne Backup-Verifikation
```

```
Restore auf laufender Anwendung
```

```
Restore ohne Audit
```

```
Restore durch Produktcode
```

---

# 1️⃣3️⃣ Sicherheitsprinzipien

KANIAN Restore folgt folgenden Prinzipien:

```
Deterministic Recovery
Tenant Isolation
Auditability
Operational Safety
```

---

# 1️⃣4️⃣ Executive Summary

KANIAN garantiert:

```
Tenant Restore
Core Restore
Full Platform Restore
Disaster Recovery
Auditierte Wiederherstellung
```

Damit ist die Plattform auch bei kritischen Infrastrukturproblemen wiederherstellbar.

---

# Version

```
KANIAN_RESTORE_PROCEDURE_1.0
```

---

✅ Damit hast du jetzt **Enterprise-Governance komplett für Daten-Resilienz**:

```
KANIAN_PLATFORM_ISOLATION_REGLES_METIER_1.1
KANIAN_DATABASE_SECURITY_MODEL_1.0
KANIAN_BACKUP_POLICY_1.0
KANIAN_RESTORE_PROCEDURE_1.0
```

Diese vier Dokumente zusammen bilden:

```
Enterprise SaaS Infrastructure Governance
```

---

Wenn du möchtest, kann ich dir als nächsten Schritt noch etwas bauen, das **extrem wichtig für Multi-Tenant SaaS ist**:

**KANIAN_TENANT_DISASTER_RECOVERY_PLAYBOOK**

Das ist eine **praktische Step-by-Step-Recovery-Checkliste für Produktion** (für den Ernstfall).
