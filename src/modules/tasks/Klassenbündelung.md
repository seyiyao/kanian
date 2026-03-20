Perfekt.
Jetzt machen wir **keine Produktdiskussion mehr**, sondern eine **harte, umsetzbare Rechte-Matrix**, direkt übersetzbar in **Roles & Permissions**.

Ich definiere **pro Klasse**:

* ✅ **Darf**
* ⛔ **Darf nicht**
* 🎯 **Zweck der Begrenzung** (wichtig für Business-Logik)

Das ist **dein internes Master-Dokument** für RBAC.

---

# 🔐 RECHTE-MATRIX – TICKETS & MASSNAHMEN

---

## 🟦 CORE

**Rolle:** `operator` / `mitarbeiter`
**Ebene:** Ausführung

### ✅ Darf

* Ticket **erstellen**
* Eigene Tickets **sehen**
* Tickets des **zugewiesenen Teams** sehen
* Status ändern:

  * `open → in_progress`
  * `in_progress → review`
* Kommentare hinzufügen
* Anhänge hochladen
* Fälligkeit **sehen**
* Ort, Priorität, Beschreibung **sehen**
* Mobile Nutzung (Formular, Statuswechsel)

### ⛔ Darf NICHT

* Tickets anderer Teams sehen
* Tickets **anderen Teams zuweisen**
* Status `closed` setzen
* Tickets archivieren / wiederherstellen
* Kanban sehen
* Dashboards / KPIs sehen
* Exporte (PDF / Excel)
* Ticket-Historie (Audit)
* Suche über alle Tickets
* Filter nach Team / Einrichtung

### 🎯 Zweck

> Mitarbeitende **arbeiten**, aber **steuern nicht**
> Kein Kontrollgefühl, kein Druck, kein „Überwacht-Werden“

---

## 🟩 PLUS

**Rolle:** `qmb`, `pdl`, `leitung`
**Ebene:** Qualitätssteuerung

### ✅ Darf

Alles aus **CORE**, plus:

* **Alle Tickets der Einrichtung** sehen
* Kanban-Board (inkl. Drag & Drop)
* Tickets **Teams zuweisen**
* Status setzen inkl.:

  * `review → closed`
  * `on_hold`
* Tickets archivieren & reaktivieren
* Ticket-Dashboard (KPIs, Heatmap)
* Filter & Suche (Status, Team, Fälligkeit)
* Exporte:

  * Ticketliste PDF / Excel
  * Einzelnes Ticket PDF
* Historie & Audit einsehen
* Tickets aus **Begehungen automatisch erzeugt** prüfen & freigeben

### ⛔ Darf NICHT

* Trägerweite Sicht
* Einrichtungsvergleiche
* Zentrale KPI-Aggregation
* Globale Rollen ändern
* Systemweite Workflows konfigurieren
* AI-Regeln verändern

### 🎯 Zweck

> Verantwortung **tragen**, nicht nur kontrollieren
> Qualität **lenken**, nicht nur dokumentieren

---

## 🟥 PRO / TRÄGER

**Rolle:** `traeger_admin`, `system_qm`
**Ebene:** Organisation & Strategie

### ✅ Darf

Alles aus **PLUS**, plus:

* Tickets **aller Einrichtungen** sehen
* Einrichtungsvergleiche
* Trägerweite Dashboards
* Benchmark:

  * Erledigungsquote
  * Fristüberschreitungen
  * Ticketlast pro Standort
* Zentrale Exporte (alle Einrichtungen)
* Rollen & Rechte je Einrichtung verwalten
* Teams systemweit verwalten
* Workflows konfigurieren:

  * Auto-Zuweisung
  * Eskalation
* AI-Routing aktivieren/deaktivieren
* Feature-Toggles pro Einrichtung

### ⛔ Darf NICHT

* Operative Tickets **bearbeiten** (optional sperren!)
* Kommentare in operativen Tickets schreiben (empfohlen)

### 🎯 Zweck

> **Führen**, nicht eingreifen
> Überblick statt Mikromanagement

---

# 6️⃣ Technische Übersetzung (damit du es sauber baust)

### Rollen (empfohlen)

```txt
operator
team_member
qmb
leitung
traeger_admin
```

### Feature-Flags (empfohlen)

```txt
can_view_all_tickets
can_assign_team
can_close_ticket
can_view_kanban
can_export
can_view_dashboard
can_view_audit
can_manage_roles
can_view_cross_tenant
```

👉 **Business-Modell = Feature-Flags + Rollen**, nicht Code-Duplizierung

---

# 7️⃣ Ganz wichtig (Marktstrategie!)

> **CORE muss billig sein**
> **PLUS ist dein Geldbringer**
> **PRO ist dein strategischer Hebel**

Du hast **genau richtig** gebaut – jetzt **verkaufst du Kontrolle, nicht Software**.

---

## Nächster Schritt (logisch):

👉 **2.4 Preisstrategie je Klasse**
inkl. realistischer Pflege-Preisschwellen

Sag einfach:
**„Weiter mit 2.4 Preisstrategie“**
