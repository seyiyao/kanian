# 🔒 KANIAN – REGLES METIER

## Ticket-Status-System 1.0 (Frozen Governance)

---

## 1️⃣ Grundprinzip

Ein Ticket besitzt:

* genau einen Status
* genau eine operative Verantwortung
* einen klar definierten Statusfluss
* unveränderbare Finalzustände

Der Status darf **nur innerhalb des definierten Flows** geändert werden.

---

# 2️⃣ Ticket-Typen

## 🟢 Self Task

Definition:

```
assignee_team_id IS NULL
```

Merkmale:

* Ersteller = Bearbeiter
* Kein 4-Augen-Prinzip
* Kein Review

Flow:

```
open → in_progress → closed
```

---

## 🔵 Team Ticket

Definition:

```
assignee_team_id IS NOT NULL
```

Merkmale:

* Ersteller ≠ operativer Bearbeiter
* 4-Augen-Prinzip aktiv

Flow:

```
open 
→ in_progress 
→ ready_for_review 
→ verified
```

Optional:

```
ready_for_review → in_progress (Rückgabe)
```

---

# 3️⃣ Status-Bedeutung (Semantik)

| Status           | Bedeutung                                     |
| ---------------- | --------------------------------------------- |
| open             | Ticket ist erstellt, Arbeit nicht begonnen    |
| in_progress      | Operative Bearbeitung läuft                   |
| ready_for_review | Bearbeitung abgeschlossen, wartet auf Prüfung |
| verified         | Ersteller hat Arbeit abgenommen (Final)       |
| closed           | SelfTask abgeschlossen (Final)                |
| archived         | System-Endzustand                             |

---

# 4️⃣ Rollenregeln (Verantwortungsreinheit)

## Team Ticket

### open → in_progress

Nur Assignee darf starten.

### in_progress → ready_for_review

Nur Assignee darf freigeben.

### ready_for_review → verified

Nur Creator darf verifizieren.

### ready_for_review → in_progress

Nur Creator darf zurückgeben.

---

## SelfTask

Der Bearbeiter darf:

* starten
* schließen

---

# 5️⃣ Final-Status-Regel

Status:

```
verified
closed
archived
```

Sind final.

Sie dürfen **nie wieder geändert werden.**

DB blockiert dies.

---

# 6️⃣ Integritätsregeln

### Regel 1 – Verantwortlichkeit

Ein Ticket muss immer haben:

```
assignee_team_id OR assignee_id
```

Nie beides leer.

---

### Regel 2 – updated_by Pflicht

Bei jeder Statusänderung:

```
updated_by MUSS gesetzt sein
```

Sonst DB-Block.

---

### Regel 3 – Flow ist deterministisch

Kein Status darf übersprungen werden.

Beispiel verboten:

```
open → verified
```

---

# 7️⃣ Architektur-Absicherung

Die Regeln existieren auf 4 Ebenen:

1. Controller
2. Service
3. Flow Rules
4. Datenbank-Trigger

Keine Business-Regel existiert nur im Code.

---

# 8️⃣ Änderungsprinzip (wichtig für dich)

Wenn du später etwas ändern willst:

1. Zuerst dieses Dokument anpassen.
2. Dann Flow-Definition anpassen.
3. Dann Service prüfen.
4. Dann DB-Trigger prüfen.
5. Dann Tests manuell durchspielen.

Nie umgekehrt.

---

# 9️⃣ Definition von "Bug"

Ein Bug ist:

* Wenn Systemverhalten von dieser Regles Métier abweicht.
* Nicht wenn UI anders aussieht.
* Nicht wenn jemand sich mehr Rechte wünscht.

Referenz ist immer dieses Dokument.

---

# 🔟 Governance-Versionierung

Aktuelle Version:

```
KANIAN_TASK_FLOW_1.0
```

Solange du diese Version nicht änderst,
darf sich der Flow nicht ändern.