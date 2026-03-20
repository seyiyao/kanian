# 📄 Datei

```
docs/governance/KANIAN_SECURITY_REGLES_METIER_1.0.md
```

---

```markdown
# 🔒 KANIAN – REGLES METIER

# Security & Authentication 1.0

*(Login Security · Account Protection · Security Events)*

---

## Status

Version: 1.0  
Status: Verbindlich  
Gültig ab: sofort  
Geltungsbereich: gesamte Tenant-Applikation

---

# 1️⃣ Ziel dieser Regel

Diese Datei definiert die verbindlichen Sicherheitsregeln für:

```

Authentifizierung
Account-Schutz
Brute-Force-Abwehr
Security Event Logging
Session-Sicherheit

```

Sie ergänzt folgende Governance-Regeln:

```

KANIAN_PLATFORM_ISOLATION_REGLES_METIER_1.1
KANIAN_ACCESS_CONTROL_REGLES_METIER_1.0

```

---

# 2️⃣ Sicherheitsprinzipien

KANIAN folgt den Sicherheitsprinzipien:

```

Least Privilege
Fail Secure
Auditability
Deterministic Behaviour

```

Authentifizierungsprozesse müssen immer:

```

nachvollziehbar
begrenzt
überwachbar

```

sein.

---

# 3️⃣ Passwort-Sicherheit

Passwörter müssen ausschließlich gespeichert werden mit:

```

bcrypt

```

Direkter Vergleich von Passwort-Strings ist unzulässig.

Zulässige Passwortprüfung:

```

bcrypt.compare()

```

Passwörter dürfen niemals:

```

im Klartext gespeichert werden
in Logs erscheinen
in Audit-Logs gespeichert werden

```

---

# 4️⃣ Login-Prozess

Der Login-Prozess folgt der verbindlichen Reihenfolge:

```

1 Login Request
2 Account Lock Guard
3 Passwortprüfung
4 Failed Login Counter
5 Session Erstellung
6 Security Event Logging

```

Keine dieser Stufen darf übersprungen werden.

---

# 5️⃣ Account Lock Mechanismus

Zum Schutz vor Brute-Force-Angriffen verwendet KANIAN einen Account-Lock-Mechanismus.

Folgende Felder existieren in:

```

users

```
```

failed_login_attempts
last_failed_login
locked_until

```

---

## 5.1 Lock Guard

Vor jeder Passwortprüfung muss geprüft werden:

```

locked_until > now()

```

Wenn diese Bedingung erfüllt ist:

```

Login muss blockiert werden

```

Fehlermeldung:

```

Account temporarily locked

```

---

## 5.2 Fehlversuche zählen

Bei jedem fehlgeschlagenen Login muss das System aktualisieren:

```

failed_login_attempts = failed_login_attempts + 1
last_failed_login = now()

```

---

## 5.3 Lock nach Fehlversuchen

Wenn:

```

failed_login_attempts >= 5

```

muss das System setzen:

```

locked_until = now() + interval '15 minutes'
failed_login_attempts = 0

```

Dies verhindert automatisierte Brute-Force-Angriffe.

---

## 5.4 Reset nach erfolgreichem Login

Nach erfolgreichem Login muss das System setzen:

```

failed_login_attempts = 0
locked_until = NULL

```

---

# 6️⃣ Security Event Logging

Alle sicherheitsrelevanten Ereignisse müssen gespeichert werden.

Speicherort:

```

security_events

```

---

## 6.1 Eventtypen

Beispiele für Security Events:

```

LOGIN_SUCCESS
LOGIN_FAILED
PASSWORD_CHANGED
ACCOUNT_LOCKED
SESSION_INVALIDATED
ROLE_CHANGED

```

---

## 6.2 Eventstruktur

Ein Security Event muss enthalten:

```

tenant_id
user_id
event_type
ip_address
user_agent
metadata
created_at

```

Diese Events ermöglichen:

```

Security Monitoring
Incident Response
Audit-Nachvollziehbarkeit

```

---

# 7️⃣ Session-Sicherheit

Nach erfolgreichem Login muss die Session neu generiert werden.

Beispiel:

```

req.session.regenerate()

```

Dies verhindert:

```

Session Fixation

```

Die Session muss anschließend enthalten:

```

tenantUser
permissions
system_role
tenant_id
tenant_slug

```

Fehlende Felder gelten als Sicherheitsfehler.

---

# 8️⃣ Tenant-Isolation

Login-Sicherheit gilt ausschließlich pro Tenant.

Ein gesperrter Account betrifft nur:

```

seinen Tenant

```

Cross-Tenant Locks sind unzulässig.

---

# 9️⃣ Schutz vor User Enumeration

Das System darf niemals verraten:

```

ob ein Benutzer existiert

```

Fehlermeldungen müssen daher identisch sein.

Beispiel:

```

E-Mail oder Passwort falsch

```

Dies verhindert:

```

User Enumeration
Credential Harvesting

```

---

# 🔟 Sicherheits-Invarianten

Unzulässig sind:

```

Login ohne Passwortprüfung
Login ohne Session-Regeneration
Login ohne Security Event
Account Lock umgehen
Passwort-Stringvergleich
User Enumeration

```

Diese Regeln sind verbindlich.

---

# 1️⃣1️⃣ Audit-Pflicht

Auditpflichtig sind:

```

Login
Logout
Password Change
Account Lock
Role Changes

```

Audit muss enthalten:

```

user
tenant_id
timestamp
action
ip

```

Audit ersetzt nicht das Security Event Logging.

Beide Systeme erfüllen unterschiedliche Zwecke.

---

# 1️⃣2️⃣ Änderungsregel

Änderungen an folgenden Bereichen erfordern:

```

Login-Mechanismus
Password-Security
Account Lock
Security Events

```

Folgende Schritte sind verpflichtend:

```

1 Versionsanhebung dieser Datei
2 Code Review
3 Security Review
4 Regressionstest

```

---

# 1️⃣3️⃣ Executive Summary

KANIAN schützt Benutzerkonten durch:

```

bcrypt Passwortschutz
Failed Login Counter
Automatischen Account Lock
Security Event Logging
Session Regeneration

```

Diese Mechanismen verhindern:

```

Brute-Force Angriffe
Credential Stuffing
Session Fixation
User Enumeration

```

Die Login-Sicherheit ist ein zentraler Bestandteil der Plattform-Sicherheit.

---

# Version

```

KANIAN_SECURITY_REGLES_METIER_1.0

```
```

---

✅ Damit hast du jetzt eine **vollständige Enterprise-Governance-Struktur**:

```
docs/governance/

KANIAN_PLATFORM_ISOLATION_REGLES_METIER_1.1
KANIAN_ACCESS_CONTROL_REGLES_METIER_1.0
KANIAN_SECURITY_REGLES_METIER_1.0
```

Diese drei Regeln decken ab:

```
Architektur
Zugriffskontrolle
Authentifizierungs-Sicherheit
```

Das ist genau die Struktur, die **Enterprise SaaS Systeme verwenden**.
