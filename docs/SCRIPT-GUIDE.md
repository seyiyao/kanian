Natürlich! Ich erstelle dir einen **GUIDE** wie man deine `package.json`-Scripts verwendet – mit einfacher Beschreibung **wann** und **warum** du sie benutzen solltest.

Hier ist die Datei `SCRIPT-GUIDE.md`, die du in dein Projekt legen kannst:

---

# Sanovia – Script Guide

**Stand:** 2025-06-01

Hier findest du eine Übersicht aller vorhandenen NPM-Skripte und wie du sie nutzt!

---

## 📦 **Projekt-Setup und Start**

| Script                 | Befehl        | Beschreibung                                                                         |
| ---------------------- | ------------- | ------------------------------------------------------------------------------------ |
| **Lokale Entwicklung** | `npm run dev` | Starte das Projekt mit automatischem Reload (mit `nodemon`). Perfekt zum Entwickeln. |
| **Produktion starten** | `npm start`   | Starte das Projekt in **Production Mode** (ohne Auto-Reload).                        |

---

## 🛠️ **Datenbank**

| Script                       | Befehl                | Beschreibung                                                                             |
| ---------------------------- | --------------------- | ---------------------------------------------------------------------------------------- |
| **Datenbank initialisieren** | `npm run init-db`     | Erstellt die initiale SQLite-Datenbank (`database.sqlite`). Nur einmal am Anfang nötig.  |
| **Datenbank checken**        | `npm run check-db`    | Überprüft die Integrität der SQLite-Datenbank (gute Routine bei Problemen).              |
| **Migration ausführen**      | `npm run migrate`     | Führt alle **SQL-Migrations** aus, um deine Datenbank auf den neuesten Stand zu bringen. |
| **Migration für DEV**        | `npm run migrate:dev` | Führt Migrations im **Entwicklungsmodus** aus.                                           |

---

## 🧹 **Code-Qualität**

| Script                     | Befehl                 | Beschreibung                                                        |
| -------------------------- | ---------------------- | ------------------------------------------------------------------- |
| **Lint prüfen**            | `npm run lint`         | Findet Code-Fehler (Syntax, Style) mit ESLint.                      |
| **Lint automatisch fixen** | `npm run lint:fix`     | Behebt automatisch viele Lint-Fehler.                               |
| **Code formatieren**       | `npm run format`       | Formatiert alle Dateien mit **Prettier**.                           |
| **Format-Check**           | `npm run check-format` | Überprüft, ob der Code richtig formatiert ist (**ohne zu ändern**). |

---

## 🧪 **Testing**

| Script                    | Befehl                  | Beschreibung                                                                          |
| ------------------------- | ----------------------- | ------------------------------------------------------------------------------------- |
| **Tests ausführen**       | `npm run test`          | Führt alle Unit-/Integration-Tests aus.                                               |
| **Tests im Watch-Modus**  | `npm run test:watch`    | Tests automatisch bei jeder Änderung neu starten.                                     |
| **Test Coverage Bericht** | `npm run test:coverage` | Führt Tests aus und erstellt einen **Coverage-Report** (Wie viel Code getestet wird). |

---

## 🔒 **Berechtigungen und Rollen**

| Script                         | Befehl                    | Beschreibung                                                                            |
| ------------------------------ | ------------------------- | --------------------------------------------------------------------------------------- |
| **Berechtigungen prüfen**      | `npm run check:sync`      | Überprüft, ob alle Rollen und Berechtigungen synchronisiert sind.                       |
| **YAML-Datenbank sync**        | `npm run sync:yaml-db`    | Synchronisiert die Rollen-Berechtigungen mit YAML-Dateien (Backup der Rechte-Struktur). |
| **Berechtigungen fixen**       | `npm run fix:permissions` | Führt ein Auto-Healing der Berechtigungen durch (empfohlen bei Fehlern).                |
| **Rollen exportieren**         | `npm run export:roles`    | Exportiert alle Rollen und Berechtigungen als CSV.                                      |
| **Rollen verwalten**           | `npm run manage:roles`    | CLI-Tool, um Rollen zu erstellen/bearbeiten/löschen.                                    |
| **YAML-Backup erstellen**      | `npm run backup:yaml`     | Erstellt ein Backup der YAML-Berechtigungsdateien.                                      |
| **Healthcheck Berechtigungen** | `npm run healthcheck`     | Überprüft ob Berechtigungen konsistent und vollständig sind.                            |
| **Read-Only Check**            | `npm run check:readonly`  | Prüft ob "nur lesen"-Felder korrekt gesetzt sind (Sicherheit).                          |

---

## 🛡️ **Sonstiges**

| Script                   | Befehl                  | Beschreibung                                                                                            |
| ------------------------ | ----------------------- | ------------------------------------------------------------------------------------------------------- |
| **Importe prüfen**       | `npm run check:imports` | Überprüft, ob alle `require`/`import` Pfade korrekt sind (z.B. nach refactor).                          |
| **Importe reparieren**   | `npm run fix:imports`   | Repariert Import-Pfade automatisch (nur vorsichtig verwenden).                                          |
| **Dokumentation prüfen** | `npm run audit-docs`    | Überprüft, ob alle wichtigen Dokumentationen (README, CHANGELOG, SECURITY) existieren und aktuell sind. |

---

## 📢 **Wichtige Hinweise**

* Für die **Produktion**: immer erst `npm run migrate` und `npm run lint` durchführen, bevor du startest!
* YAML-basierte Berechtigungen müssen regelmäßig mit `npm run sync:yaml-db` oder `npm run backup:yaml` gesichert werden.
* Vor neuen Releases solltest du:

  1. `npm run lint`
  2. `npm run test`
  3. `npm run test:coverage`
  4. `npm run audit-docs`
     ausführen.

---

✅ **Tipp**: Wenn du dir unsicher bist, starte immer mit:

```bash
npm run audit-docs
npm run check:sync
```

Das hilft dir, häufige Fehler frühzeitig zu finden!

---

**Kanian** – Qualität, auf die du zählen kannst.
🌟 **Version:** 1.0.0 — Stand 2025

---

**Dateiname:**
➡️ `docs/SCRIPT-GUIDE.md`
(oder einfach in dein Projektroot legen)

---

Willst du, dass ich dir diese Datei direkt als `.md` zum Kopieren aufbereite? 🚀
