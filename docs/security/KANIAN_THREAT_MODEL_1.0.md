
docs/governance/
KANIAN_PLATFORM_ISOLATION_REGLES_METIER_1.1
KANIAN_ACCESS_CONTROL_REGLES_METIER_1.0
KANIAN_SECURITY_REGLES_METIER_1.0
```

und ergänzt sie auf **Architektur-Ebene**.

Du kannst die Datei **1:1 ersetzen / neu anlegen**.

---

# 📄 Datei

```
docs/security/KANIAN_THREAT_MODEL_1.0.md
```

---

```markdown
# 🔒 KANIAN – SECURITY THREAT MODEL

# Threat Model 1.0

*(Realistische Angriffe · SaaS-Sicherheit · Tenant-Isolation)*

---

## Status

Version: 1.0  
Status: Referenzdokument  
Gültig ab: sofort  
Geltungsbereich: gesamte Plattform

---

# 1️⃣ Ziel dieses Dokuments

Dieses Dokument beschreibt die realistischsten Sicherheitsbedrohungen für die **KANIAN Plattform** sowie die implementierten Schutzmechanismen.

KANIAN ist:

- Multi-Tenant SaaS
- Governance- und Qualitätsplattform
- eingesetzt im Gesundheits- und Pflegebereich

Dadurch gelten erhöhte Anforderungen an:

```

Datenschutz
Mandantenisolierung
Auditfähigkeit
Systemintegrität

```

Dieses Threat Model unterstützt:

```

Security Reviews
Architekturentscheidungen
Kunden-Audits
Risikobewertung

```

---

# 2️⃣ Bedrohungsmodell

Die folgenden Angriffe gelten als realistisch für Web-basierte SaaS-Systeme:

```

Brute-Force Login
Tenant Isolation Bypass
Broken Authorization
Cross-Site Scripting (XSS)
Cross-Site Request Forgery (CSRF)
Sensitive Data Exposure
Mass Assignment / API Manipulation

```

---

# 3️⃣ Brute-Force Login

## Angriff

Ein Angreifer versucht automatisiert eine große Anzahl möglicher Passwörter.

Beispiele:

```

password
123456
admin
pflege

```

oder nutzt bekannte Passwort-Leaks.

---

## Risiko

Bei erfolgreicher Kompromittierung kann der Angreifer:

```

Tickets einsehen
Maßnahmen manipulieren
personenbezogene Daten abrufen

```

---

## Schutzmaßnahmen

KANIAN implementiert folgende Schutzmechanismen:

```

Rate Limiting
Account Lock nach Fehlversuchen
Security Event Logging

```

### Account Lock

```

5 Fehlversuche → 15 Minuten Lock

```

Verwendete Felder:

```

failed_login_attempts
last_failed_login
locked_until

```

---

# 4️⃣ Tenant Isolation Angriff

## Angriff

Ein Angreifer versucht über manipulierte URLs oder API-Requests Daten eines anderen Mandanten zu lesen.

Beispiel:

```

/tenant/123/tickets

```

oder direkte API-Manipulation.

---

## Risiko

```

Datenleck zwischen Pflegeeinrichtungen
DSGVO-Verstoß
kritischer Sicherheitsvorfall

```

---

## Schutzmaßnahmen

KANIAN verwendet mehrere Isolationsebenen:

```

Hostname-basierte Mandantenauflösung
Tenant-spezifische Datenbanken
tenant_id / mandant_id in Business-Tabellen
getrennte Session-Domänen

```

Mandanten werden ausschließlich bestimmt über:

```

req.hostname

```

Andere Quellen sind unzulässig.

---

# 5️⃣ Broken Authorization

## Angriff

Ein Benutzer versucht Aktionen auszuführen, für die er keine Berechtigung besitzt.

Beispiele:

```

/admin
/governance
/actions/approve

```

---

## Risiko

Unberechtigte Änderungen an:

```

Tickets
Maßnahmen
Governance-Strukturen

```

---

## Schutzmaßnahmen

KANIAN verwendet ein mehrstufiges Zugriffssystem:

```

RBAC (Role Based Access Control)
Permissions
Serverseitige Middleware Guards

```

Wichtig:

```

Die Server-Logik entscheidet über Zugriff.
Die UI ist niemals Sicherheitsinstanz.

```

---

# 6️⃣ Cross-Site Scripting (XSS)

## Angriff

Ein Angreifer versucht JavaScript in Eingabefelder einzuschleusen.

Beispiel:

```

<script>alert('hack')</script>

```

---

## Risiko

XSS kann genutzt werden für:

```

Session-Diebstahl
Manipulation von UI-Aktionen
Phishing-Angriffe

```

---

## Schutzmaßnahmen

KANIAN verwendet:

```

serverseitiges HTML-Escaping
Template-Escaping

```

Bei Verwendung von EJS:

```

<%= variable %>

```

Unzulässig:

```

<%- variable %>

```

bei Benutzerinput.

---

# 7️⃣ Cross-Site Request Forgery (CSRF)

## Angriff

Ein eingeloggter Benutzer wird dazu gebracht, unbeabsichtigt eine Aktion auszuführen.

Beispiel:

```

POST /tickets/update

```

wird im Hintergrund ausgelöst.

---

## Risiko

Ungewollte Änderungen an Daten.

---

## Schutzmaßnahmen

KANIAN verwendet:

```

CSRF Tokens
serverseitige Tokenprüfung

```

Alle mutierenden Requests müssen geschützt sein:

```

POST
PUT
PATCH
DELETE

```

---

# 8️⃣ Sensitive Data Exposure

## Angriff

Fehlermeldungen oder Logs geben interne Informationen preis.

Beispiele:

```

SQL Queries
Stacktraces
DB Credentials

```

---

## Risiko

Angreifer erhalten Einblick in:

```

Datenbankstruktur
Serverarchitektur
Authentifizierungsmechanismen

```

---

## Schutzmaßnahmen

KANIAN verwendet:

```

serverseitige Logs
minimierte Fehlerausgaben im Browser
Production-Konfiguration ohne Stacktrace

````

---

# 9️⃣ Mass Assignment / API Manipulation

## Angriff

Ein Angreifer sendet manipulierte Felder an eine API.

Beispiel:

```json
{
  "status": "verified",
  "assignee_id": "..."
}
````

---

## Risiko

Business-Regeln werden umgangen.

---

## Schutzmaßnahmen

KANIAN verwendet:

```
serverseitige Validierung
Whitelist-basierte Feldprüfung
Service-Layer-Kontrolle
```

Unzulässig:

```
update(req.body)
```

ohne Feldprüfung.

---

# 🔟 Sicherheitsgrundlagen der Plattform

Die Sicherheit der Plattform basiert auf folgenden Kernmechanismen:

```
Tenant Isolation
Serverseitige Zugriffskontrolle
CSRF Schutz
Rate Limiting
Audit Logging
Security Event Logging
```

Diese Mechanismen bilden die Grundlage der Sicherheitsarchitektur.

---

# 1️⃣1️⃣ Risiko-Bewertung

Die kritischste Bedrohung für Multi-Tenant-Systeme ist:

```
Tenant Data Leak
```

KANIAN minimiert dieses Risiko durch:

```
Host-basierte Mandantenauflösung
separate Datenbanken
Tenant-IDs in Business-Tabellen
```

---

# 1️⃣2️⃣ Beziehung zu anderen Governance-Dokumenten

Dieses Threat Model ergänzt folgende Dokumente:

```
KANIAN_PLATFORM_ISOLATION_REGLES_METIER
KANIAN_ACCESS_CONTROL_REGLES_METIER
KANIAN_SECURITY_REGLES_METIER
```

Diese Dokumente definieren:

```
Architekturregeln
Zugriffskontrolle
Authentifizierung
```

Das Threat Model beschreibt dagegen:

```
Bedrohungen
Risiken
Schutzmechanismen
```

---

# 1️⃣3️⃣ Executive Summary

KANIAN implementiert mehrere Sicherheitsmechanismen, um typische Web- und SaaS-Angriffe zu verhindern.

Besonders relevant sind:

```
Mandantenisolierung
rollenbasierte Zugriffskontrolle
CSRF-Schutz
Account-Lock gegen Brute-Force
Security Event Logging
Audit-Logging
```

Die Plattform ist damit auf typische Bedrohungen für Multi-Tenant-SaaS-Systeme vorbereitet.

---

# Version

```
KANIAN_THREAT_MODEL_1.0
```

---

```

---

✅ Damit hast du jetzt eine **saubere Security-Dokumentstruktur**:

```

docs/

governance/
KANIAN_PLATFORM_ISOLATION_REGLES_METIER_1.1
KANIAN_ACCESS_CONTROL_REGLES_METIER_1.0
KANIAN_SECURITY_REGLES_METIER_1.0

security/
SECURITY_POLICY.md
KANIAN_THREAT_MODEL_1.0.md

```

Diese Struktur entspricht ziemlich genau dem Aufbau vieler **ISO-27001-fähiger SaaS-Plattformen**.

---

Wenn du möchtest, kann ich dir noch ein Dokument erstellen, das für **Pflege-Träger / Krankenhäuser / Behördenkunden extrem wichtig wird**:

```

KANIAN_DATA_PROTECTION_MODEL_1.0

```

Das beschreibt:

```

DSGVO
Mandanten-Datentrennung
Audit-Nachvollziehbarkeit
Auftragsverarbeitung

```

Viele B2B-Kunden fragen genau danach.
```
