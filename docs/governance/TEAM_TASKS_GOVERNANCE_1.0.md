# 📄 TEAM_TASKS_GOVERNANCE_1.0.md

```md
# KANIAN – TEAM TASKS GOVERNANCE 1.0
Status: verbindlich  
Gültig ab: Version 1.0  
Scope: Tasks-Modul (Team-Ansicht, Team-Zuordnung, Zugriff)

---

# 1. Grundprinzip

Die Team-Ansicht ist eine **organisatorische Sicht**, keine Rollen-Sicht.

Ein Benutzer sieht Team-Tickets ausschließlich dann, wenn:

- er in `user_teams` Mitglied dieses Teams ist
- das Team zum gleichen Tenant gehört
- das Ticket nicht archiviert ist

Rollen (qm, management, lead, etc.) gewähren **keinen automatischen Zugriff** auf Team-Tickets.

---

# 2. Verantwortungsdefinition

## 2.1 Operative Verantwortung

Ein Ticket gehört operativ:

- einem Benutzer (`assignee_id`)
- oder einem Team (`assignee_team_id`)

Die Team-Ansicht zeigt ausschließlich Tickets mit:

```

t.assignee_team_id IN (Teams des Users)

```

Keine weitere Logik ist erlaubt.

---

## 2.2 Keine Vermischung

In Team-Queries sind folgende Bedingungen VERBOTEN:

- OR t.created_by = user
- OR user.role = 'qm'
- OR user.role = 'management'
- Globale findAll()-Fallbacks
- Rollenbasierte SQL-Bypasses

Die Team-Sicht ist rein organisatorisch.

---

# 3. Zugriffsmatrix

| Ansicht | Sicht |
|---------|-------|
| /tasks/my | Nur assignee_id = user |
| /tasks/team | Nur Teams aus user_teams |
| /tasks | Management-Filterliste |
| /tasks/governance | KPI & Eskalation |
| /tasks/sla | SLA-Überblick |

Keine Vermischung dieser Ebenen.

---

# 4. Mandantenisolierung

KANIAN verwendet eine Multi-DB-Architektur.

- Jede Tenant-Datenbank ist physisch isoliert.
- `user_teams.tenant_id` dient zusätzlicher logischer Absicherung.
- Es existieren keine Cross-Database Foreign Keys.

Team-Zugriff darf niemals tenant-übergreifend sein.

---

# 5. Datenbankregeln

## user_teams

Pflichtfelder:

- user_id (FK → users)
- team_id (FK → teams)
- tenant_id (NOT NULL)
- role ('member' | 'lead')

PK:
(user_id, team_id)

Index:
- user_id
- team_id
- tenant_id

---

# 6. Code-Regeln (verbindlich)

## 6.1 Team-Query MUSS enthalten:

```

WHERE t.tenant_id = $1
AND t.status <> 'archived'
AND t.assignee_team_id IN (
SELECT ut.team_id
FROM user_teams ut
WHERE ut.user_id = $2
AND ut.tenant_id = $1
)

```

Keine Erweiterungen ohne Governance-Review.

---

## 6.2 Rollenprüfung erfolgt im Controller

Zulässige Rollen für Team-Ansicht:

- lead
- qm
- management

Die Rolle gewährt nur Seitenzugriff, nicht Datenerweiterung.

---

# 7. QMB-Regel

Ein QMB sieht Team-Tickets nur dann, wenn:

- er in `user_teams` diesem Team zugeordnet ist

QMB ist kein automatischer Global-Owner.

Globale Sicht erfolgt ausschließlich über:

- Governance-Ansichten
- Management-Filter
- SLA-Dashboards

---

# 8. Änderungsregel

Jede Änderung an:

- ticket.list.read.model.js
- listTeam.controller.js
- user_teams Struktur

erfordert:

- Dokumentationsanpassung
- Governance-Review
- Regressionstest

---

# 9. Ziel dieser Regel

Verhindert:

- Verantwortungsverwischung
- Rollen-Leaks
- ISO-Verstöße
- spätere Architektur-Erosion
- unbewusste „Quick Fix“-Erweiterungen

---

# 10. Prinzip

Team-Sicht = organisatorische Zuständigkeit  
Rollen-Sicht = Governance / Management  

Diese Ebenen dürfen niemals vermischt werden.

---

Ende.
```

---

# 🎯 Warum das gut ist

* Klar
* Kurz
* Technisch präzise
* Entwickler-sicher
* ISO-argumentierbar
* Kein Overengineering
