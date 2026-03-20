# 📦 Sanovia X04 – Materialmodul Dokumentation

## Inhaltsverzeichnis

1. [Überblick](#überblick)
2. [Modulstruktur](#modulstruktur)
3. [Funktionen & Views](#funktionen--views)
4. [Nutzerrollen & Berechtigungen](#nutzerrollen--berechtigungen)
5. [Technische Hinweise](#technische-hinweise)
6. [Export & Reporting](#export--reporting)
7. [Zukunft & Erweiterungen](#zukunft--erweiterungen)

---

## Überblick

Das Materialmodul in Sanovia X04 unterstützt alle Kernprozesse rund um:

* Materialverwaltung
* Lagerhaltung & Inventur
* Lieferantenmanagement
* Bestellungen & Buchungen
* Verbrauchsauswertungen & QM-Meldungen

Ziel: **Sichere, nachvollziehbare und transparente Verwaltung aller Materialien in einer Einrichtung.**

---

## Modulstruktur

Pfad: `src/modules/material`

**Teilmodule:**

* `catalog` – Materialstammdaten
* `inventur` – Inventurformulare & Protokolle
* `lieferanten` – Lieferantenverwaltung
* `bestellungen` – Bestellwesen
* `lagerverwaltung` – Lagerübersicht mit Bestand
* `buchungen` – Materialbewegungen (Zugang/Abgang/Umlagerung)
* `reports` – Auswertungen, QM, Visualisierung

---

## Funktionen & Views

### 📘 Katalog

* Material anlegen: Name, Kategorie, Haltbarkeit, Lagerort
* Kategorie-Auswahl über `kategorien`-Mapping

### 📦 Buchungen

* Typen: Zugang / Abgang / Umlagerung
* Eingabefelder: Menge, Lagerorte, Grund
* Bei "Defekt" wird automatisch QM-Meldung erzeugt

### 📋 Inventur

* Ist/Soll-Abgleich mit Differenzanzeige
* Nach Benutzer und Datum dokumentiert

### 🛒 Bestellungen

* Material + Menge + Datum + Status
* Status: offen / in Bearbeitung / abgeschlossen

### 🚚 Lieferanten

* Kontakte, Produktbereiche, Übersicht und Bearbeitung

### 🏬 Lagerverwaltung

* Materialbestand mit Min-Warnung (`table-danger` bei Unterschreitung)
* Anzeige nach Lagerort und Kategorie

### 📊 Reports

* Verbrauchsauswertung (Top-Abgänge)
* Export als CSV, PDF, XLSX über `exportHelper`
* Chart.js-basierte Diagramme

---

## Nutzerrollen & Berechtigungen

### Sichtbare Module (je nach Rolle)

* `Materialverwaltung`
* `Führungsreports`
* `QM-Dashboard`

### Berechtigungen

* `report.export` (Verbrauchsreport / CSV)
* `module.hauswirtschaft` / `module.material`
* `admin.panel.view` für Überblick

Hinweis: Rechte werden in `req.session.user.permissions` gepflegt.

---

## Technische Hinweise

* Templates via **EJS** (`views/*.ejs`)
* Layout eingebunden mit `<% layout = 'layout' %>`
* SQL-Abfragen direkt via `better-sqlite3`
* Modularisierung über Routen wie `/routes/*.routes.js`
* Exporte via `utils/exportHelper.js`

### JS-Integration

* Charts: `public/js/chart-verbrauch.js`
* DOM-Interaktionen für CSV-Export

---

## Export & Reporting

### Verbrauchsreport

Pfad: `/material/reports/verbrauch`

* Diagramm und Tabelle
* CSV-Export-Button
* Abfrage mit Datum-Filtern möglich (`from`, `to`)

### QM-Dashboard

Pfad: `/material/qm`

* Typ- und Status-Verteilung
* Zeitverlauf (Monatsstatistik)
* Visualisiert mit Chart.js

---

## Zukunft & Erweiterungen

✅ Ideen für Enterprise-Erweiterungen:

* Rollenbasiertes Dashboard (z. B. Pflege vs. Technik)
* API-Schnittstellen für Inventurscanner
* Lieferantenauswertung (Ranking, Zuverlässigkeit)
* Automatische Bestellvorschläge bei Mindestbestand
* Excel-Import für Materialkatalog

---

## Empfehlung zur Pflege

* Versionsänderungen dokumentieren (`CHANGELOG.md`)
* Modultests bei Buchung, Report und Export automatisieren
* Zugriffsrechte klar dokumentieren

---

> Stand: Mai 2025 – Dokument automatisch generiert
