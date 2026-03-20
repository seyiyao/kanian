# 🔒 Ticket Location Governance
**KANIAN Enterprise – Architekturdefinition**
Version: 1.0  
Status: Frozen  
Gültig ab: KANIAN_TASK_FLOW_1.0

---

## 🎯 Ziel dieser Definition

Diese Dokumentation definiert eindeutig,  
welche Quelle für die Standort-Information eines Tickets maßgeblich ist.

Es wird bewusst **keine neue Logik implementiert**.

Ziel ist:

- Eindeutigkeit
- Revisionssicherheit
- Keine Mehrdeutigkeit
- Keine implizite Datenpriorisierung

---

# 🧱 Grundprinzip

Ein Ticket hat genau **eine fachlich führende Standortquelle**.

Prioritätsregel:

1️⃣ Wenn `source_type` gesetzt ist → Quelle ist führend  
2️⃣ Andernfalls → `tickets.location` ist führend

Es gibt **keine Mischlogik**.

---

# 🔴 Regel 1 – Source ist authoritative

Wenn ein Ticket erstellt wurde mit:

- `source_type = 'begehung'`
- `source_id` referenziert `begehungen_massnahmen`

Dann gilt:

> Die Location der Begehung ist fachlich maßgeblich.

In diesem Fall ist:

`tickets.location` nur eine technische Spiegelung oder Anzeigehilfe.

Die fachliche Wahrheit liegt im referenzierten Datensatz.

---

# 🔵 Regel 2 – Kein Source → Ticket ist eigenständig

Wenn:

- `source_type IS NULL`
- `source_id IS NULL`

Dann ist:

> `tickets.location` die authoritative Quelle.

Das Ticket ist eigenständig.

---

# 🚫 Was ausdrücklich nicht erlaubt ist

- ❌ Gleichzeitige fachliche Interpretation beider Felder
- ❌ Dynamisches Umschalten der führenden Quelle
- ❌ Implizite Überschreibung von Location-Werten
- ❌ Hintergrund-Synchronisation ohne klaren Zweck
- ❌ Mehrdeutige Anzeigequellen im UI

---

# 🔐 Datenbank-Integrität

Die Integrität wird sichergestellt durch:

- CHECK `chk_source_pair`
- CHECK `chk_source_type_allowed`
- FK `fk_ticket_source_begehung (ON DELETE RESTRICT)`

Damit ist ausgeschlossen:

- Halbkonfigurierte Source-Zustände
- Verwaiste Referenzen
- Inkonsistente Standortbezüge

---

# 🧠 Architektur-Entscheidung

KANIAN verfolgt bewusst **keine automatische Location-Synchronisation**.

Warum?

Automatische Spiegelungen führen zu:

- Nicht deterministischem Zustand
- Audit-Unklarheit
- Historischer Unnachvollziehbarkeit

Stattdessen gilt:

> Quelle definiert Wahrheit.

---

# 📊 Governance-Auswirkung

Diese Definition stellt sicher:

- Klare Datenhoheit
- ISO-Audit-Fähigkeit
- Revisionssichere Standortinterpretation
- Keine implizite Business-Logik im UI

---

# 🔒 Freeze-Status

Diese Definition ist Teil von:

- Workflow-Version: `KANIAN_TASK_FLOW_1.0`
- Rollenmatrix-Version: `1.0`

Änderungen an dieser Definition erfordern:

- Neue Workflow-Version
- Neue Architektur-Dokumentation
- Governance-Freigabe

---

# 🏁 Zusammenfassung

| Fall | Führende Quelle |
|------|-----------------|
| source_type gesetzt | referenzierte Quelle |
| kein source_type | tickets.location |

Keine weiteren Interpretationen.

Deterministisch.  
Explizit.  
Revisionssicher.