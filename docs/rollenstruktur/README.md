# 📚 Rollen-Hierarchie – Pflegeheim App

Dieses Dokument beschreibt die hierarchische Struktur der Rollen innerhalb der Pflegeheim-Management-Applikation. Es dient als Grundlage für Zugriffsrechte, Berechtigungsvererbung, Berechtigungsprüfungen und Rollenkonflikte.

## 🗂️ Zweck der Datei `roleHierarchy.json`

Die Datei `roleHierarchy.json` stellt eine **strukturierte Abbildung der Führungs- und Rollenverhältnisse** dar. Sie erlaubt es dem System – oder dem Administrator – folgende Fragen effizient zu beantworten:

- Wer darf wessen Berichte lesen oder exportieren?
- Wer steht hierarchisch über wem?
- Welche Rolle erbt Sichtrechte anderer Rollen?
- Wie lassen sich Berichtszugriffe, Auditpfade oder Eskalationslogiken abbilden?

## 🔑 Beispielhafte Nutzung

Diese Datei wird **aktuell rein dokumentarisch** verwendet, kann jedoch in Zukunft für folgende Zwecke verwendet werden:

| Zweck | Beschreibung |
|-------|--------------|
| 🔐 Zugriffskontrolle | Wer darf was sehen, freigeben oder bestätigen |
| 📊 Berichtszugriff | Wer darf Berichte anderer Rollen lesen/exportieren |
| 📋 Rollenprüfung | Zentrale Prüfung bei Mehrrolleninhabern |
| 🧩 Modul-Integration | Anbindung an neue Funktionen mit Rechteprüfung |
| 👁️ Transparenz | Für QMB, GF und Admins verständlich und prüfbar |

## 🧭 Rollenstruktur: Überblick

```json
{
  "Wohnbereichsleitung": [],
  "Pflegedienstleitung": ["Wohnbereichsleitung"],
  "Hauswirtschaftsleitung": [],
  "Reinigungsleitung": [],
  "Wäschereileitung": [],
  "Küchenleitung": [],
  "Sozialdienstleitung": [],
  "Haustechnikleitung": [],
  "IT-Verantwortliche": [],
  "Einrichtungsleitung": [
    "Pflegedienstleitung",
    "Hauswirtschaftsleitung",
    "Reinigungsleitung",
    "Wäschereileitung",
    "Küchenleitung",
    "Sozialdienstleitung",
    "Haustechnikleitung",
    "IT-Verantwortliche"
  ],
  "QMB": [
    "Einrichtungsleitung",
    "Pflegedienstleitung",
    "Hauswirtschaftsleitung",
    "Reinigungsleitung",
    "Wäschereileitung",
    "Küchenleitung",
    "Sozialdienstleitung",
    "Haustechnikleitung",
    "IT-Verantwortliche"
  ],
  "Geschäftsführung": [
    "QMB",
    "Einrichtungsleitung",
    "Pflegedienstleitung",
    "Hauswirtschaftsleitung",
    "Reinigungsleitung",
    "Wäschereileitung",
    "Küchenleitung",
    "Sozialdienstleitung",
    "Haustechnikleitung",
    "IT-Verantwortliche"
  ]
}
## 🔐 Setup-Hinweis für DEV

Bevor du startest:

1. Kopiere `.env.example` → `.env`
2. Fülle Secrets aus (`CORE_SESSION_SECRET`, `APP_SESSION_SECRET`, `ENCRYPTION_KEY`)
3. Starte den Server:
   ```bash
   npm run dev
