Hier ist die **bereinigte, DB-kompatible und enterprise-sichere Version** deiner Datei.
Sie berücksichtigt:

* deine **DB-Statuswerte** (`draft → pending → active → archived`)
* **kein superadmin**
* klare **Execution / Authoring / Governance / Administration Trennung**
* vollständige **Kompatibilität zu Governance 3.1**

Diese Datei kann **1:1 Copy-Paste** verwendet werden und **ersetzt vollständig** die bisherige Version.

---

# 📄 Datei (vollständiger Ersatz)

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

# 3️⃣ Fachrollen

Das Qualitätsradar verwendet folgende Fachrollen:

```
employee
lead
expert
management
qm
```

Diese Rollen werden aus den Benutzerrollen abgeleitet.

---

# 4️⃣ Plattformadministration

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

Administratoren dürfen **keine Begehungen durchführen** und **keine Maßnahmen erstellen**.

---

# 5️⃣ Fachrollen im Qualitätsradar

Fachrollen arbeiten innerhalb des Qualitätsradars.

Diese Rollen besitzen **keine Plattformadministration**.

---

# 6️⃣ Rollenmodell im Qualitätsradar

Das Qualitätsradar unterscheidet folgende operative Rollen:

```
Employee
Lead
Expert
Management
QMB
```

---

# 7️⃣ Employee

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

# 8️⃣ Lead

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

# 9️⃣ Expert (Fachverantwortliche)

Experten sind fachliche Spezialisten.

Beispiele:

```
Hygienebeauftragte
Datenschutzbeauftragte
Brandschutzbeauftragte
Sicherheitsfachkraft
```

Experten besitzen **Theme-gebundenen Zugriff**.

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
Geschäftsführung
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

QMB ist fachlicher Owner des Qualitätsradars.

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

# 1️⃣2️⃣ Execution vs Authoring vs Governance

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

Experten dürfen ausschließlich innerhalb ihres Themes arbeiten.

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

# 1️⃣3️⃣ Checklisten-Workflow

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
Expert übergibt zur Prüfung
↓
Status = pending
↓
QMB prüft
↓
QMB aktiviert Template
↓
Status = active
```

Archivierte Templates besitzen Status:

```
archived
```

Bestehende Sessions bleiben unverändert gemäß:

```
Snapshot-Regel
KANIAN_QUALITAETSRADAR_GOVERNANCE_3.1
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

# 1️⃣5️⃣ Theme-basierter Zugriff

Experten besitzen Zugriff ausschließlich auf ihre Themen.

Beispiele:

```
Hygiene
Brandschutz
Datenschutz
Arbeitssicherheit
```

Systemprüfung:

```
user.themes includes pruefbereich.theme
```

QMB besitzt Zugriff auf alle Themen.

Management besitzt globalen Execution-Zugriff.

---

# 1️⃣6️⃣ Guard-Konzept

Access-Kontrolle erfolgt über Guards.

Wichtige Guards:

```
requireExpert
requireExpert
requireAuthor
requireQMB
requireThemeAccess
requireGovernance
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

# 1️⃣7️⃣ Sicherheitsprinzipien

Das Access-System folgt folgenden Prinzipien:

```
Least Privilege
Separation of Duties
Theme Isolation
Auditability
```

Niemand besitzt mehr Rechte als notwendig.

---

# 1️⃣8️⃣ Auditpflicht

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

# 1️⃣9️⃣ Unzulässige Zustände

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

# 2️⃣0️⃣ Änderungsregel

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

# 2️⃣1️⃣ Executive Summary

KANIAN trennt klar:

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

Diese Trennung schützt:

```
Audit Integrität
Datenintegrität
Governance Stabilität
Skalierbarkeit
```

---

# 🔐 Version

```
KANIAN_QUALITAETSRADAR_ACCESS_1.1
```

---

✅ Damit ist deine Access-Governance jetzt:

* **DB-kompatibel**
* **Governance-3.1-konform**
* **deterministisch**
* **auditfähig**
* **Enterprise-sicher**

---

Wenn du möchtest, kann ich dir noch **eine sehr wichtige Governance-Datei zeigen, die dir aktuell noch fehlt**, obwohl dein System sonst schon sehr Enterprise ist:

```
KANIAN_TICKETS_REGLES_METIER_1.0
```

Die definiert sauber die Beziehung zwischen:

```
Massnahmen
Tickets
Workflow
Status
```

und verhindert später **sehr viele Logikfehler im Tasks-Modul**.
