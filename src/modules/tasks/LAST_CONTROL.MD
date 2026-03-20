1. create + upload: datei nicht eröffnetbar. prüfen warum

2. Datei mit Kommentar oder Uhrzeit von comment referenzieren/umbenenne, sonst schwierig später einzuordnen


3. Sehr gute Frage. Ich definiere dir die **beiden Probleme präzise**, mit **Risiko, technischer Ursache und konkreter Konsequenz**. So kannst du entscheiden, ob und wie du sie ändern willst — **ohne deine Architektur kaputt zu machen**.

---

# Problem 1: `userId: undefined`

## Beobachtung im Log

```
[TICKET_STATUS_UPDATE]
userId: undefined
```

## Technische Ursache

Der Controller nutzt korrekt:

```js
const actingUser = req.session?.tenantUser;
```

Aber im Service wird nur übergeben:

```js
user_id
```

Und im Audit wird teilweise nur gesetzt:

```js
await audit({ id: user_id }, ...)
```

Wenn irgendwo im Flow `user_id` fehlt oder nicht korrekt gesetzt wird, entsteht:

```
user_id = null
```

oder

```
userId: undefined
```

---

## Konkretes Risiko

### 1️⃣ Governance-Verlust

In deinem System ist Audit laut Policy eine **Beweiskette**.

Wenn `user_id` fehlt, entsteht ein Audit-Eintrag ohne Verantwortlichen:

```
Ticket status changed
actor = unknown
```

Damit geht verloren:

* wer den Status geändert hat
* wer das Ticket erstellt hat
* wer eine Maßnahme ausgelöst hat

---

### 2️⃣ Haftungsproblem

In einem Governance-System (QM, Pflege, Compliance) ist genau das kritisch.

Beispiel:

```
Ticket geschlossen
Maßnahme nicht umgesetzt
Audit sagt:
User = null
```

Damit ist die **Verantwortlichkeit nicht nachweisbar**.

---

### 3️⃣ Audit-Chain bleibt zwar gültig

Wichtig:

Die Hash-Chain funktioniert trotzdem.

Aber der Eintrag ist **fachlich unvollständig**.

---

## Konsequenz

Das System bleibt technisch stabil, aber:

```
Audit verliert Beweiswert
```

---

# Problem 2: Audit innerhalb der Business-Transaktion

## Aktueller Ablauf

```
BEGIN
ticket insert
uploads speichern
audit schreiben
COMMIT
notification
```

---

## Technische Ursache

Audit wird mit derselben Transaktion ausgeführt wie:

```
Ticket-Erstellung
Upload-Speicherung
```

---

## Konkretes Risiko

### 1️⃣ Audit-DB-Fehler blockiert Business

Beispiel:

```
Core-DB kurz nicht erreichbar
Audit INSERT schlägt fehl
```

Dann passiert:

```
ROLLBACK
Ticket wird NICHT erstellt
```

---

### 2️⃣ Cross-Domain-Abhängigkeit

Deine Architektur trennt bewusst:

```
Tenant DB
Core DB
```

Wenn Audit Teil der Business-Transaktion ist, entsteht indirekt:

```
Tenant Business hängt von Core DB ab
```

Das widerspricht der Isolation-Strategie.

---

### 3️⃣ Skalierungsproblem

In großen SaaS-Systemen passiert regelmäßig:

```
Audit-System unter hoher Last
```

Wenn Audit blockiert:

```
Produkt blockiert
```

---

## Konsequenz

Das System bleibt korrekt, aber:

```
Tenant-Produkt wird abhängig vom Core-Audit
```

Das ist **architektonisch unerwünscht**.

---

# Wichtig: Was KEIN Problem ist

Viele Entwickler denken fälschlich:

> Audit muss Teil der Business-Transaktion sein.

Das ist **nicht nötig**, weil dein Audit bereits:

```
append-only
hash chain
immutable
```

ist.

Wenn Audit nach dem Commit geschrieben wird, bleibt die Beweiskette korrekt.

---

# Zusammenfassung

## Problem 1

```
userId undefined
```

Konsequenz:

```
Audit-Eintrag ohne Verantwortlichen
→ Governance-Verlust
```

---

## Problem 2

```
Audit innerhalb der Business-Transaktion
```

Konsequenz:

```
Tenant Business wird abhängig vom Core Audit
→ Architekturverletzung
```

---

# Wichtig: Dein System ist trotzdem stabil

Diese Punkte sind **keine kritischen Bugs**, sondern **Architekturverbesserungen**.

Dein System erfüllt bereits:

* Tenant-Isolation
* Core-Audit
* Hash-Chain
* Partitioned Audit
* Governance-Policy

Das ist schon **sehr gut umgesetzt**.

---

Wenn du möchtest, kann ich dir noch etwas zeigen, was **wirklich kritisch werden kann**, wenn man es nicht richtig baut:

**TenantPoolFactory + tenantDb Middleware**

Dort entsteht bei vielen SaaS-Systemen später ein Problem mit:

```
Connection Leakage
Tenant Context Drift
```

Deine Logs zeigen bereits Hinweise darauf.


4. Nach assign verschwindet es aus der creator sicht, sodass Comments, Status verschwinden. er sieht schon my, aber er soll auch sehen, die die er anderen zugewiesen hat


5. Statusänderung. Bearbeiter kann von "in Bearbeitung automatisch zu "abgschlossen" klicken, ohne Validierung von creator. Diese Regel muss auch vorhanden sein, sowohl für teams- als auch für userzuweisung

6. Header: neu: nur Neue Aufgabe ist sichtbar für Management. bitte begehungen auch. muss für alle sichtbar sein (qm, expert, management, ggf. lead)


