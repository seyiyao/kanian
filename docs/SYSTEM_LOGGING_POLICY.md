
---

# 🔁 2️⃣ `docs/SYSTEM_LOGGING_POLICY.md`
## 🔐 (Neu erstellen / AUDIT-LOGGING-POLICY ersetzen)

```md
# 📊 SYSTEM LOGGING POLICY – Kanian

## 1. Ziel

Diese Richtlinie beschreibt das technische System-Logging der Kanian Plattform.
System-Logs dienen der Fehleranalyse, Stabilitätsüberwachung und Sicherheitserkennung.

Sie sind nicht identisch mit dem revisionssicheren Business-Audit.

---

# 2. Geltungsbereich

Erfasst werden:

- HTTP-Requests
- Fehler (500er, Exceptions)
- Authentifizierungsversuche
- Zugriff verweigert
- System-Jobs
- Integrationen
- Sicherheitsanomalien

---

# 3. Log-Inhalte

Ein System-Log kann enthalten:

- timestamp
- log_level (INFO, WARN, ERROR)
- message
- module
- url
- ip_address
- user_id (falls vorhanden)
- tenant_slug (falls vorhanden)

Keine Speicherung von:

- Passwörtern
- Tokens
- sensiblen Klartextdaten

---

# 4. Speicherung

System-Logs können gespeichert werden in:

- Core-Datenbank (zentrale Logging-Tabelle)
- Log-Dateien (z. B. Zugriff verweigert)
- Monitoring-Systemen (optional)

Log-Rotation:

- Monatliche Archivierung möglich
- Komprimierung in ZIP-Formate erlaubt
- Technische Logs unterliegen keiner revisionsrechtlichen Hash-Chain

---

# 5. Zugriff

System-Logs sind zugänglich für:

- Administratoren
- DevOps
- Security Officer

Zugriff nur über gesicherte Kanäle (HTTPS/VPN).

---

# 6. Alarmierung

Das System unterstützt:

- Alarmierung bei ungewöhnlichen Login-Versuchen
- Sicherheitswarnungen
- Fehler-Reporting
- Optionale Anbindung an SIEM / Monitoring

---

# 7. Datenschutz

- Data Minimization Prinzip
- Keine sensiblen Daten im Klartext
- Zugriffskontrolle gemäß Art. 32 DSGVO

---

# 8. Abgrenzung

System-Logging ist kein revisionssicheres Audit.

Revisionsrelevante Aktionen werden ausschließlich
gemäß `AUDIT_POLICY.md` protokolliert.

---

# 9. Inkrafttreten

Diese Richtlinie tritt am: <Datum einfügen> in Kraft.  
Letzte Aktualisierung: <Datum einfügen>
