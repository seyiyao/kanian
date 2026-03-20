# Changelog

Alle signifikanten Änderungen an diesem Projekt werden in diesem Dokument dokumentiert.

Das Format basiert auf [Keep a Changelog](https://keepachangelog.com/de/1.0.0/), und dieses Projekt hält sich an [Semantic Versioning](https://semver.org/lang/de/).

## [Unreleased]
- 🛠️ Laufende Verbesserungen und Fixes.
- 🚧 Tests für zukünftige Versionen.

## [1.0.0] – 2025-06-01
### Hinzugefügt
- 🧾 Vollständige Audit-Log-Implementierung mit Hash-Chain (DSGVO-konform).
- 🔒 Zwei-Faktor-Authentifizierung (2FA) für Admin-Zugriffe.
- 📜 SECURITY-POLICY.md und AUDIT-LOGGING-POLICY.md eingeführt.
- 🛡️ Sicherer Export von Audit-Logs als CSV/PDF mit Filterung.
- 📦 Monatliche Archivierung der Logs und Aufbewahrung für 3 Jahre.
- 🛠️ Job Scheduler für automatische Archivierung und Löschung alter Logs.
- 📬 E-Mail-Benachrichtigungen bei sicherheitsrelevanten Events (z.B. Login-Fails, System Errors).

### Geändert
- 🔄 Update der Datenbankstruktur für Audit-Log-Indizes (Performance-Optimierung).
- 🧹 Refactoring des Logger-Moduls für verbesserte Wartbarkeit.

### Entfernt
- ❌ Veraltetes manuelles Logging entfernt zugunsten einer sicheren Logging-Pipeline.

## [0.9.0] – 2025-05-01
### Hinzugefügt
- 🏗️ Basis-Infrastruktur (Express Server, Session Management, SQLite3).
- 🖥️ Grundstruktur der Admin-Module (Auth, Audit, Facility).
- 📑 Swagger API Dokumentation eingerichtet.

---

## Wie wird dieses Changelog gepflegt?
- Änderungen werden **vor jedem Release** eingetragen.
- Versionierung nach **SemVer**: MAJOR.MINOR.PATCH
- Veröffentlichungen werden mit einem **git tag** versehen.
- Bei **kritischen Sicherheitsupdates** erfolgt ein gesonderter Hinweis.

---

*Letzte Aktualisierung: 2025-06-01*
