# 📊 Views im Modul `material/reports/`

## Übersicht

Die folgenden Views bilden die Material-Reporting-Funktionalität ab:

| View                             | Zweck                                | Datei                                     |
|----------------------------------|--------------------------------------|-------------------------------------------|
| `verbrauch-report.ejs`          | Detailseite mit Materialverbrauch    | `views/verbrauch-report.ejs`              |
| `reports-dashboard.ejs`        | Einstiegs-Dashboard (Top 5 + Links) | `views/reports-dashboard.ejs`             |
| `material-report-dashboard.ejs` | Alternative Übersicht mit Buttons    | `views/material-report-dashboard.ejs`     |
| `qm-dashboard.ejs`              | QM-Meldungen + Diagramme            | `views/qm-dashboard.ejs`                  |

---

## 🧾 `verbrauch-report.ejs` – Verbrauchsreport

> Vollständige Report-Seite für Materialabgänge

**Rolle:**
- Zeigt alle Materialien mit `typ = 'abgang'`
- Balkendiagramm (Chart.js)
- CSV-Export direkt im Browser

**Technik:**
- Daten werden im Controller als `labels`, `values`, `daten` übergeben
- `<%- JSON.stringify(...) %>` verwendet, um korrektes JS-Array zu erzeugen
- Optionaler Fallback für leere Daten

---

## 📊 `reports-dashboard.ejs`

> Klassisches Admin-Dashboard für Materialbewegungen

**Rolle:**
- Zeigt letzte Buchung, QM-Meldungen, Inventur-Logs
- Tabellenansicht für Top 5 Verbrauch
- Navigationsbuttons zur Detailansicht (z. B. Verbrauchsreport)

---

## 🔁 `material-report-dashboard.ejs`

> Alternative Einstiegsseite ins Reporting mit Visual Cards

**Rolle:**
- Gleiche Datenbasis wie `reports-dashboard`
- Fokus auf visuelle Darstellung (Cards)
- Verlinkt auf `/material/reports/verbrauch`, `/qm`, `/inventur`

---

## 📋 `qm-dashboard.ejs`

> Qualitätssicherungs-Dashboard für Meldungen

**Rolle:**
- Zeigt letzte 100 QM-Meldungen
- Chart.js: Typ, Status, Zeitverlauf
- Optional: Integration von `POST` zum Hinzufügen

**Datennutzung:**
- `typLabels`, `typWerte`, `statusLabels`, `statusWerte`, `monatLabels`, `monatWerte`

---

## 🔐 Sicherheitskonzept

- Alle Routen verwenden `isAuthenticated` Middleware
- Rollen & Berechtigungen steuern Sichtbarkeit (z. B. `report.export`)
- Server-Side Rendering sorgt für keine Datenlecks im JS

---

## 🔧 Hinweise für Entwickler

- JS-Fehler vermeiden durch `<%- JSON.stringify(...) %>` statt `<%= ... %>`
- `canvas`-Elemente nur anzeigen, wenn Daten vorhanden
- Für mehr Modularität können die Diagramme in `public/js/` ausgelagert werden

---

📁 **Pfadstruktur Beispiel**
src/
└── modules/
└── material/
└── reports/
├── views/
│ ├── verbrauch-report.ejs
│ ├── reports-dashboard.ejs
│ ├── material-report-dashboard.ejs
│ └── qm-dashboard.ejs
├── controllers/
└── routes/
