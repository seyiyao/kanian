# IT-Sicherheitsrichtlinie (SECURITY POLICY)

## 1. Ziel
Diese Richtlinie definiert die Sicherheitsanforderungen und -maßnahmen, die bei der Entwicklung, dem Betrieb und der Wartung der Sanovia Plattform einzuhalten sind. Ziel ist es, Vertraulichkeit, Integrität und Verfügbarkeit der Daten sicherzustellen sowie die Einhaltung von Datenschutzanforderungen (DSGVO) und Industriestandards (z.B. ISO 27001) zu gewährleisten.

## 2. Geltungsbereich
Diese Richtlinie gilt für:
- Alle Systeme, Server und Endgeräte der Plattform.
- Alle Mitarbeiter:innen, Dienstleister:innen und Partner:innen mit Zugang zu Systemen und Daten.
- Alle Software-Komponenten und APIs der Sanovia Plattform.

## 3. Sicherheitsprinzipien

### 3.1. Vertraulichkeit
- Zugang zu Systemen erfolgt auf Basis von `Least Privilege`.
- Speicherung sensibler Daten erfolgt verschlüsselt (AES-256, RSA 2048+).
- Passwörter werden mit `bcrypt` oder einem äquivalent starken Algorithmus gespeichert.

### 3.2. Integrität
- Alle Audit-Logs werden mit einer Hash-Kette (`SHA-256`) gesichert (Chain of Trust).
- Versionskontrolle durch Git, inkl. Change-Tracking.

### 3.3. Verfügbarkeit
- Backup-Mechanismen für kritische Systeme täglich.
- Redundante Systeme für Produktionsumgebung (HA-Setup).
- Wiederherstellungszeit (`RTO`) max. 4 Stunden.

## 4. Zugriffskontrolle
- Zwei-Faktor-Authentifizierung (2FA) bei administrativen Accounts verpflichtend.
- Sitzungen werden bei Inaktivität automatisch abgemeldet.
- Periodisches Wechseln der Passwörter alle 180 Tage.

## 5. Netzwerk- und Systemsicherheit
- SSL/TLS 1.2+ für sämtliche Verbindungen.
- Einsatz von WAF (Web Application Firewall) für öffentliche Schnittstellen.
- Security-Updates und Patches spätestens 7 Tage nach Release einspielen.

## 6. Logging & Monitoring
- Alle sicherheitsrelevanten Aktionen werden auditierbar geloggt.
- Logs sind manipulationssicher (Hash-Chain) und werden revisionssicher archiviert.
- Alarme bei Anomalien oder ungewöhnlichen Zugriffsmustern via SIEM-Integration.

## 7. Datenschutz (DSGVO)
- Privacy by Design und Privacy by Default Grundsätze implementiert.
- Rechte auf Auskunft, Berichtigung und Löschung werden technisch unterstützt.
- Data Processing Agreements (DPA) mit allen Auftragsverarbeitern vorhanden.

## 8. Notfallmanagement
- Business Continuity Plan (BCP) vorhanden.
- Penetrationstests und Schwachstellenscans mind. einmal jährlich.
- Incident Response Team (IRT) mit klar definierten Rollen und Eskalationsstufen.

## 9. Sensibilisierung & Schulung
- Jährliche Schulung für Mitarbeiter:innen zu IT-Sicherheit und Datenschutz.
- Awareness-Programme für Phishing-Simulationen.

## 10. Inkrafttreten
Diese Richtlinie tritt mit sofortiger Wirkung in Kraft und ist von allen Mitarbeitenden verbindlich einzuhalten.

*Letzte Aktualisierung: <Datum einfügen>*
