# 📄 KANIAN_TASK_ASSIGNMENT_GOVERNANCE_1.1.md

Speicherpfad:

```
docs/governance/KANIAN_TASK_ASSIGNMENT_GOVERNANCE_1.1.md
```

---

# 🔒 KANIAN – REGLES METIER

## Assignment & Ownership 1.1 (Enterprise Hardened)

Status: Verbindlich
Gültig ab: Version 1.1
Scope: Tasks-Modul – Zuweisung, Ownership, Übernahme
Workflow-Version: KANIAN_TASK_FLOW_1.0

---

# 1️⃣ Grundprinzip

Ein Ticket besitzt zu jedem Zeitpunkt:

* genau eine operative Verantwortung
* genau einen Status
* eine eindeutige Ownership-Struktur

Ownership ist entweder:

```
User-Owned   → assignee_id IS NOT NULL
Team-Owned   → assignee_team_id IS NOT NULL
```

Beide dürfen nicht gleichzeitig operativ wirken.

---

# 2️⃣ Ticket-Typen

## 🟢 Self Task

Definition:

```
assignee_team_id IS NULL
assignee_id = created_by
```

Merkmale:

* Ersteller = Bearbeiter
* Kein 4-Augen-Prinzip
* Kein Review-Status
* Kein Team-Pool

---

## 🔵 Team Ticket

Definition:

```
assignee_team_id IS NOT NULL
```

Merkmale:

* Operative Verantwortung kann wechseln
* 4-Augen-Prinzip aktiv
* Review durch Creator

---

# 3️⃣ Final-Status-Regel (Absolut)

Status:

```
verified
archived
```

Sind final.

Folgende Aktionen sind danach verboten:

* Statusänderung
* Assign to User
* Assign to Team
* Take Ticket
* Return to Team

Finale Tickets sind unveränderlich.

---

# 4️⃣ Assign to User

## Voraussetzungen

* Actor ist TeamLead des zugewiesenen Teams
* Ticket ist nicht final
* Ziel-User ist aktiv
* Ziel-User gehört zum assignee_team_id
* Tenant stimmt überein

## Zusatzregel

Bei Neuzuweisung (Owner-Wechsel) ist ein Kommentar verpflichtend.

## Verboten

* Cross-Team-Zuweisung
* Zuweisung bei finalem Status
* Zuweisung an inaktive User

---

# 5️⃣ Assign to Team

## Voraussetzungen

* Actor ist TeamLead
* Ticket ist nicht final
* Ziel-Team gehört zum gleichen Tenant

## Verboten

* Änderung bei finalem Status
* Tenant-übergreifende Zuweisung

---

# 6️⃣ Take Ticket (Self-Assign)

## Definition

Ein Benutzer übernimmt ein Team-Ticket aus dem Team-Pool.

## Voraussetzungen

* Ticket ist Team-Owned
* Ticket ist nicht final
* Ticket hat keinen assignee_id
* Actor ist Mitglied des assignee_team_id
* Actor ist nicht SelfTask-Owner

## Verboten

* Übernahme eines finalen Tickets
* Übernahme eines bereits zugewiesenen Tickets
* Übernahme durch Nicht-Team-Mitglied
* Übernahme eines SelfTasks

---

# 7️⃣ Return to Team

## Definition

Ein Ticket wird vom aktuellen Bearbeiter zurück in den Team-Pool gegeben.

## Voraussetzungen

* Ticket ist Team-Owned
* Ticket ist nicht final
* Ticket hat einen assignee_id
* Actor ist TeamLead

## Wirkung

```
assignee_id = NULL
```

Das Ticket bleibt Team-Owned.

---

# 8️⃣ Ownership-Invarianten

Folgende Zustände sind unzulässig:

* Ticket ohne assignee_id UND ohne assignee_team_id
* Ticket mit finalem Status und veränderter Ownership
* Cross-Team-Owner-Wechsel
* Tenant-übergreifende Zuweisung

---

# 9️⃣ Audit-Pflicht

Jede Ownership-Änderung erzeugt:

* History-Eintrag
* Audit-Event
* Tenant-konforme Protokollierung

Keine Ownership-Änderung ohne Audit.

---

# 🔟 Architektur-Schutz

Diese Regeln sind abgesichert durch:

1. Controller-Prüfung
2. Service-Prüfung
3. Flow-Regeln
4. Final-Status-Schutz
5. Tenant-Isolation
6. Audit-System

Keine Business-Regel existiert nur auf einer Ebene.

---

# 11️⃣ Definition von Bug

Ein Bug liegt vor, wenn:

* Final-Status manipuliert werden kann
* Cross-Team-Assign möglich ist
* Ownership ohne Audit geändert wird
* Ticket ohne Verantwortlichen existiert
* Tenant-Isolation verletzt wird

UI-Abweichungen sind kein Governance-Bug.

---

# 12️⃣ Änderungsregel

Änderungen an:

* assignToUser
* assignToTeam
* takeTicket
* returnToTeam
* permissions.tasks.js
* tickets.model

erfordern:

1. Anpassung dieses Dokuments
2. Code-Review
3. Regressionstest
4. Versionserhöhung

---

# 13️⃣ Executive Summary

KANIAN garantiert:

* Eindeutige Ownership
* Unveränderliche Finalzustände
* Keine Cross-Team-Verantwortungsverschiebung
* Auditierbare Zuweisungshistorie
* Revisionssicheren Workflow

---

# 🔐 Version

```
KANIAN_TASK_ASSIGNMENT_1.1
```
