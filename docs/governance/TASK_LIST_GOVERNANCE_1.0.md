# 🔒 KANIAN TASK LIST GOVERNANCE 1.0
Status: Verbindlich  
Gültig ab: sofort  
Geltungsbereich: Tasks-Modul – Listenansicht

---

# 1. Zweck

Dieses Dokument definiert die verbindlichen Regeln für die Ticket-Listenansicht im KANIAN-System.

Ziel:

- Revisionssicherheit
- Verantwortungsreinheit
- KPI-Stabilität
- Keine Status-Vermischung
- Enterprise-konforme Filterlogik

Diese Regeln dürfen nicht ohne Governance-Prüfung geändert werden.

---

# 2. Mandanten-Isolation (Tenant Isolation)

## Regel

Jede Ticket-Listenabfrage MUSS enthalten:

    WHERE t.tenant_id = $1

Es ist strikt untersagt:

- Subqueries ohne tenant_id
- Joins ohne Tenant-Kontext
- Cross-Tenant-Abfragen

Verstoß = kritischer Governance-Fehler.

---

# 3. Archiv-Regel

## Definition

Status = 'archived' ist:

- Nicht operativ
- Nicht KPI-relevant
- Nicht Teil aktiver Listen

## Pflichtregel

Alle Listenabfragen müssen enthalten:

    AND t.status <> 'archived'

Ausnahme:

Nur explizite Archiv-Views dürfen archived anzeigen.

---

# 4. Deterministische Sortierung

## Pflichtregel

Alle Listenabfragen müssen sortieren nach:

    ORDER BY t.created_at DESC, t.id DESC

Begründung:

- stabile Pagination
- reproduzierbare Exporte
- konsistente UI-Reihenfolge
- keine inkonsistente Sortierung bei gleichen Timestamps

Ein einfaches ORDER BY created_at ist unzulässig.

---

# 5. Status-Filter Governance

## 5.1 Erlaubte Datenbank-Status

- open
- in_progress
- ready_for_review
- verified
- closed
- archived

Andere Statuswerte sind nicht zulässig.

---

## 5.2 Management-Filter (abstrakte Business-Filter)

Diese Filter sind KEINE DB-Status:

- overdue
- active

### Mapping-Regeln:

### overdue

    t.due_date IS NOT NULL
    AND t.due_date < NOW()
    AND t.status NOT IN ('verified','closed','archived')

### active

    t.status IN ('open','in_progress','ready_for_review')

Diese Definitionen dürfen nicht verändert werden,
ohne Governance-Update.

---

# 6. Verantwortungsreinheit

## 6.1 Eigene Tickets

Definition:

    t.assignee_id = user_id

Nicht erlaubt:

- created_by Vermischung
- Team-Vermischung
- OR-Konstrukte

"My" bedeutet ausschließlich operative Verantwortung.

---

## 6.2 Team-Tickets

Definition:

    t.assignee_team_id = team_id

oder

    t.assignee_team_id IN (
        SELECT team_id
        FROM user_teams
        WHERE user_id = $2
    )

Keine impliziten Erweiterungen erlaubt.

---

## 6.3 Erstellte Tickets

Definition:

    t.created_by = user_id

Diese Liste hat KEINE operative Bedeutung.
Sie dient rein dokumentarischer Nachverfolgung.

---

# 7. KPI-Schutz

Listen dürfen NICHT:

- verified als active zählen
- archived in operative KPIs einbeziehen
- closed als offen behandeln

Status-Semantik ist strikt einzuhalten.

---

# 8. Performance-Anforderung

Für Enterprise-Betrieb müssen folgende Indizes existieren:

- (tenant_id, created_at DESC, id DESC)
- (tenant_id, status)
- (tenant_id, assignee_id)
- (tenant_id, assignee_team_id)

Fehlende Indizes sind ein Performance-Risiko.

---

# 9. Unveränderliche Kernregeln

Folgende Elemente sind Governance-kritisch:

- Tenant-Filter
- archived-Ausschluss
- deterministische Sortierung
- Status-Mapping

Änderungen erfordern:

- Dokumentationsupdate
- Code-Review
- Governance-Freigabe

---

# 10. Zielbild

Die Ticket-Liste ist:

- stabil
- auditierbar
- reproduzierbar
- KPI-sicher
- Enterprise-konform
- revisionsfest

Ende.