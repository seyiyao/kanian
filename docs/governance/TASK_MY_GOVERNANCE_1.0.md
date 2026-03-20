

# 🛠 Enterprise-optimierte Version

Hier ist deine Governance – präzisiert, aber ohne inhaltliche Änderung:

---

# 🔒 KANIAN TASK “MY” GOVERNANCE 1.1

Status: Verbindlich
Gültig ab: sofort
Geltungsbereich: Tasks-Modul – „Meine Aufgaben“

---

# 1. Zweck

Dieses Dokument definiert verbindlich die Bedeutung der Ansicht:

> „Meine Aufgaben“

Die Ansicht ist ein operatives Governance-Element.
Sie dient ausschließlich der Abbildung persönlicher Verantwortung.

---

# 2. Operative Definition

„My“ bedeutet ausschließlich:

> Der eingeloggte Benutzer ist operativ verantwortlich.

Technische Definition:

```sql
t.assignee_id = user_id
```

Weitere Verantwortungsannahmen sind unzulässig.

---

# 3. Ausschlusskriterien

Folgende Konstruktionen sind untersagt:

* OR t.created_by = user_id
* Team-Zugehörigkeit
* user_teams-Abfragen
* Rollenbasierte Erweiterungen
* Mischlogiken aus created_by und assignee

Begründung:

Ersteller ≠ Verantwortlicher
Team-Mitglied ≠ Verantwortlicher

Verantwortung darf nicht implizit erweitert werden.

---

# 4. Status-Regel

„My“ enthält ausschließlich operative Status.

Nicht operative Status sind ausgeschlossen.

Pflicht:

```sql
AND t.status <> 'archived'
```

Falls weitere technische Zustände existieren (z. B. deleted, system_hidden),
sind diese ebenfalls auszuschließen.

„My“ ist keine historische oder technische Ansicht.

---

# 5. Sortierregel (Verbindlich)

```sql
ORDER BY t.created_at DESC, t.id DESC
```

Begründung:

* deterministische Reihenfolge
* stabile Pagination
* keine Ergebnis-Verschiebung
* revisionssicher

Pagination muss auf exakt dieser Sortierung basieren.

---

# 6. Tenant-Isolation

Pflichtbestandteile jeder Query:

```sql
WHERE t.tenant_id = $1
AND t.assignee_id = $2
AND t.status <> 'archived'
```

Fehlt einer dieser Bestandteile,
liegt ein Governance-Verstoß vor.

---

# 7. KPI-Abgrenzung

Die „My“-Ansicht darf nicht verwendet werden für:

* Management-KPIs
* Strukturanalyse
* Team-Performance-Messung
* Governance-Reporting

Sie ist ausschließlich eine persönliche Arbeitsansicht.

---

# 8. Änderungsregel

Änderungen an:

* Definition von „My“
* Verantwortungslogik
* Status-Einbeziehung
* Tenant-Isolation
* Sortierregel

erfordern:

* Dokumentationsupdate
* Code-Review
* Governance-Freigabe

---

# 9. Zielbild

„Meine Aufgaben“ bedeutet:

* 100 % operative Verantwortung
* 0 % Rollenvermischung
* 0 % Interpretationsspielraum
* 100 % Audit-Klarheit

Ende.
