```
docs/governance/KANIAN_QUALITAETSRADAR_ACCESS_1.1.md
```

---

# 🔒 KANIAN – REGLES METIER

# Qualitätsradar Access Governance 1.1

*(Execution / Authoring / Governance Trennung)*

Status: **Verbindlich**
Version: **1.1**
Scope: Zugriff auf Qualitätsradar Funktionen

Workflow-Version:

```
KANIAN_QUALITAETSRADAR_ACCESS_1.1
```

Abhängigkeiten:

```
KANIAN_ACCESS_CONTROL_REGLES_METIER
KANIAN_SECURITY_REGLES_METIER
KANIAN_QUALITAETSRADAR_GOVERNANCE_3.1
KANIAN_FRAGEN_REGLES_METIER_1.0
KANIAN_PRUEFBEREICHE_REGLES_METIER_1.0
KANIAN_MASSNAHMEN_WORKFLOW_REGLES_METIER_1.0
```

---

# 1️⃣ Ziel dieser Datei

Diese Datei definiert **Access Governance für das Qualitätsradar**.

Sie regelt ausschließlich:

```
Wer darf lesen
Wer darf durchführen
Wer darf Inhalte bearbeiten
Wer darf Governance freigeben
```

Diese Datei verändert **keine Domain-Logik**.

Domain-Logik ist definiert in:

```
KANIAN_QUALITAETSRADAR_GOVERNANCE_3.1
```

---

# 2️⃣ Trennung der Ebenen

KANIAN trennt strikt folgende Ebenen:

| Ebene                   | Zweck            |
| ----------------------- | ---------------- |
| Domain Governance       | Systemlogik      |
| Access Governance       | Benutzerzugriff  |
| Plattformadministration | Systemverwaltung |

Diese Ebenen dürfen **nicht vermischt werden**.

---

# 3️⃣ Plattformadministration

Administratoren besitzen **keine fachlichen Rollen**.

Administratorrolle:

```
admin
```

Administratoren dürfen:

```
Mandanten verwalten
Benutzer verwalten
System konfigurieren
Rollen verwalten
```

Administratoren dürfen **keine fachlichen Prozesse durchführen**.

Administratoren dürfen das Qualitätsradar ausschließlich betreten für:

```
technischen Support
Debugging
Systemaudit
```

Administratoren dürfen **keine Begehungen durchführen**.

---

# 4️⃣ Fachrollen

Das Qualitätsradar verwendet folgende Fachrollen:

```
employee
lead
expert
management
qm
```

Diese Rollen werden **automatisch aus Benutzerrollen abgeleitet**.

Mapping erfolgt in:

```
src/config/role-mapping.js
```

---

# 5️⃣ Rollen im Qualitätsradar

Operative Rollen im Modul:

```
Employee
Lead
Expert
Management
QMB
```

QMB entspricht intern:

```
qm
```

---

# 6️⃣ Employee

Employee ist operatives Personal.

Employee darf:

```
Tickets sehen
Maßnahmen sehen
```

Employee darf nicht:

```
Begehungen durchführen
Maßnahmen erstellen
Checklisten verändern
```

---

# 7️⃣ Lead

Lead ist Bereichsleitung.

Beispiele:

```
Wohnbereichsleitung
Hauswirtschaftsleitung
Technische Leitung
```

Lead darf:

```
Maßnahmen sehen
Tickets sehen
Statistiken sehen
```

Lead darf nicht:

```
Begehungen durchführen
Maßnahmen erstellen
Checklisten verändern
```

---

# 8️⃣ Expert (Fachverantwortliche)

Experten sind fachliche Spezialisten.

Beispiele:

```
Hygienebeauftragte
Datenschutzbeauftragte
Brandschutzbeauftragte
Sicherheitsbeauftragte
```

Experten besitzen **theme-basierten Zugriff**.

Themes werden gespeichert in:

```
begehungen_expert_themes
```

Tabellenstruktur:

```
user_id
theme
created_at
```

Einträge definieren:

```
welche Themen ein Experte bearbeiten darf
```

Beispiel:

```
Hygienebeauftragte → hygiene
Datenschutz → datenschutz
Brandschutz → brandschutz
Sicherheitsbeauftragte → arbeitssicherheit
```

Der Zugriff wird im Code geprüft über:

```
requireThemeAccess
```

Logik:

```
user.begehungen.themes.includes(pruefbereich.theme)
```

---

# 9️⃣ Expert Rechte

Experten dürfen:

```
Begehungen durchführen
Maßnahmen erstellen
Tickets erzeugen
Statistiken einsehen
Reports exportieren
Checklisten ihres Themes bearbeiten
Fragen ihres Themes bearbeiten
```

Experten dürfen nicht:

```
Checklisten freigeben
Templates freigeben
Governance ändern
```

Änderungen durch Experten besitzen Status:

```
draft
pending
```

---

# 🔟 Management

Management ist operative Führungsebene.

Beispiele:

```
Einrichtungsleitung
Pflegedienstleitung
Geschäftsführer
```

Management darf:

```
Begehungen durchführen
Maßnahmen erstellen
Tickets erzeugen
Statistiken einsehen
Reports exportieren
```

Management darf nicht:

```
Checklisten verändern
Fragen verändern
Prüfbereiche verändern
Templates verändern
Governance konfigurieren
```

---

# 1️⃣1️⃣ QMB (Quality Owner)

QMB besitzt vollständige Governance-Kontrolle.

QMB darf:

```
Begehungen durchführen
Maßnahmen erstellen
Checklisten bearbeiten
Checklisten freigeben
Prüfbereiche verwalten
Fragen verwalten
Templates verwalten
Governance konfigurieren
Statistiken einsehen
Exporte erstellen
```

---

# 1️⃣2️⃣ Execution / Authoring / Governance

KANIAN trennt drei operative Ebenen.

---

## Execution

Execution bedeutet:

```
Begehungen durchführen
Antworten erfassen
Maßnahmen erstellen
Tickets erzeugen
```

Execution Rollen:

```
expert
management
qm
```

---

## Authoring

Authoring bedeutet:

```
Checklisten bearbeiten
Fragen erstellen
Fragen verändern
```

Authoring Rollen:

```
expert (theme-scope)
qm
```

Experten dürfen ausschließlich innerhalb ihrer Themes arbeiten.

---

## Governance

Governance bedeutet:

```
Checklisten freigeben
Templates freigeben
Systemstruktur verändern
```

Governance Rolle:

```
qm
```

---

# 1️⃣3️⃣ Template Workflow

Checklisten besitzen folgenden Lebenszyklus:

```
draft
pending
active
archived
```

Workflow:

```
Expert erstellt Änderung
↓
Status = draft
↓
Expert sendet zur Prüfung
↓
Status = pending
↓
QMB prüft
↓
QMB aktiviert Template
↓
Status = active
```

Archivierte Templates:

```
archived
```

---

# 1️⃣4️⃣ Zugriffsmatrix

| Funktion               | Employee | Lead | Expert    | Management | QMB |
| ---------------------- | -------- | ---- | --------- | ---------- | --- |
| Begehung lesen         | ❌        | ❌    | ✅         | ✅          | ✅   |
| Begehung durchführen   | ❌        | ❌    | ✅         | ✅          | ✅   |
| Maßnahmen erstellen    | ❌        | ❌    | ✅         | ✅          | ✅   |
| Tickets erstellen      | ❌        | ❌    | ✅         | ✅          | ✅   |
| Statistiken ansehen    | ❌        | ✅    | ✅         | ✅          | ✅   |
| Reports exportieren    | ❌        | ❌    | ✅         | ✅          | ✅   |
| Checklisten bearbeiten | ❌        | ❌    | ✅ (theme) | ❌          | ✅   |
| Fragen bearbeiten      | ❌        | ❌    | ✅ (theme) | ❌          | ✅   |
| Checklisten freigeben  | ❌        | ❌    | ❌         | ❌          | ✅   |
| Templates verwalten    | ❌        | ❌    | ❌         | ❌          | ✅   |

---

# 1️⃣5️⃣ Guard-Konzept

Access-Kontrolle erfolgt über Guards.

Guards:

```
requireExpert
requireExpert
requireAuthor
requireQMB
requireThemeAccess
requireGovernance
requireStatsAccess
```

Definition:

```
requireExpert
→ expert
→ management
→ qm
```

```
requireAuthor
→ expert
→ qm
```

```
requireExpert
→ expert
→ qm
```

```
requireQMB
→ qm
```

```
requireThemeAccess
→ expert (theme)
→ qm
```

---

# 1️⃣6️⃣ Sicherheitsprinzipien

Access-System folgt:

```
Least Privilege
Separation of Duties
Theme Isolation
Auditability
```

---

# 1️⃣7️⃣ Auditpflicht

Auditpflichtige Aktionen:

```
Begehung starten
Begehung abschließen
Maßnahme erstellen
Ticket erstellen
Ticket Status ändern
Ignore Entscheidung
Checklist Änderung
Checklist Freigabe
Template Freigabe
Governance Änderungen
```

Audit enthält:

```
user_id
tenant_id
timestamp
event_type
metadata
```

---

# 1️⃣8️⃣ Unzulässige Zustände

Folgende Zustände sind unzulässig:

```
Employee führt Begehung aus
Lead erstellt Maßnahme
Management verändert Checklisten
Expert aktiviert Checklisten
Admin führt Begehung aus
```

Diese Zustände müssen technisch blockiert werden.

---

# 1️⃣9️⃣ Änderungsregel

Änderungen an:

```
Execution Rollen
Authoring Rollen
Governance Rollen
Guard Definitionen
```

erfordern:

```
Versionsänderung
Security Review
Code Review
Regressionstest
```

---

# 2️⃣0️⃣ Executive Summary

KANIAN trennt strikt:

```
Execution
Authoring
Governance
Administration
```

Execution:

```
expert
management
qm
```

Authoring:

```
expert (theme)
qm
```

Governance:

```
qm
```

Administration:

```
admin
```

---

# 🔐 Version

```
KANIAN_QUALITAETSRADAR_ACCESS_1.1
```

---

✅ Damit ist dein Governance-Dokument jetzt:

* **voll kompatibel mit deiner DB**
* **kompatibel mit `begehungen_expert_themes`**
* **kompatibel mit deinem RBAC Code**
* **enterprise-auditfähig**

---

Wenn du möchtest, kann ich dir noch **eine sehr kleine Verbesserung im RBAC-Code zeigen**, die dein gesamtes **Theme-Security-System gegen Edge-Cases absichert** (das fehlt aktuell noch minimal).
