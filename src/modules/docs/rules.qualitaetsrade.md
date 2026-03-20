Perfekt 👍
Hier ist die **saubere, vollständige deutsche Version**, **1:1 normativ**,
angepasst für **KANIAN · Qualitätsradar / Begehungen**,
mit **konsequenter Verwendung von `answer_set`** (wie gewünscht).

Du kannst diesen Text **direkt** als offizielle Referenz verwenden.

---

# Geschäftsregeln — KANIAN · Qualitätsradar

Dieses Dokument definiert die **offiziellen Geschäftsregeln** des Moduls
**Begehungen / Qualitätsradar** von KANIAN.

Diese Regeln haben **normativen Charakter** und sind verbindlich für:

* technische Implementierung
* UX / UI
* Datenmodell
* Statistik & Auswertung
* organisatorische Prozesse

Wenn eine Implementierung diesen Regeln widerspricht,
**ist die Implementierung falsch – nicht dieses Dokument**.

---

## Grundprinzip

> **Eine Begehung ist eine eingefrorene Momentaufnahme der Realität zu einem bestimmten Zeitpunkt.**
>
> Spätere Änderungen am System
> **dürfen vergangene Begehungen niemals verändern, neu interpretieren oder verfälschen.**

Die **historische Stabilität** hat immer Vorrang vor redaktioneller Flexibilität.

---

## Fachlicher Wortschatz (zentrale Entitäten)

Die folgenden Entitäten bilden den **konzeptionellen Kern** des Qualitätsradars:

* Frage
* Prüfbereich
* Theme
* answer_set
* Template
* Session (Begehung)
* Formular
* Statistik
* Begehungen-Rollen

---

## Frage

### Definition

Eine **Frage** ist die kleinste bewertbare Einheit innerhalb eines Prüfbereichs.

### Regeln

* Eine Frage:

  * besitzt eine **stabile UUID**
  * ist **mindestens einem Prüfbereich** zugeordnet
  * verwendet **genau ein answer_set**
* Eine Frage kann:

  * bearbeitet
  * deaktiviert
  * ersetzt werden
* Eine Frage wird **niemals automatisch gelöscht**.

### Historische Regel (nicht verhandelbar)

> Eine Frage, die bereits in einer Begehung verwendet wurde,
> **muss dauerhaft abrufbar und statistisch auswertbar bleiben.**

Änderungen wirken sich **ausschließlich auf zukünftige Begehungen** aus.

---

## Prüfbereich

### Definition

Ein **Prüfbereich** ist eine funktionale Kontrolleinheit
(z. B. *Händehygiene*, *Dokumentation*, *Arbeitssicherheit*).

### Regeln

* Ein Prüfbereich:

  * gehört zu **genau einem Theme**
  * umfasst **0 bis n Fragen**
* Der Prüfbereich ist:

  * die Einheit, die beim Start einer Begehung ausgewählt wird
  * die **primäre Aggregationsebene** für Statistiken

### Stabilitätsregel

> Prüfbereiche sind **strukturelle Ankerpunkte**.
> Sie ändern sich selten und dürfen nicht instabil sein.

---

## Theme

### Definition

Ein **Theme** repräsentiert einen klar abgegrenzten fachlichen Bereich
(z. B. *Hygiene*, *Qualität*, *Arbeitssicherheit*).

### Regeln

* Jedes relevante Objekt gehört zu einem Theme:

  * Prüfbereiche
  * Templates
* Benutzerrechte basieren **auf Themes**
* Ein Benutzer darf **nur innerhalb seiner Themes** agieren

---

## answer_set

### Definition

Ein **answer_set** definiert die **Art der Antwort** einer Frage
(z. B. Ja/Nein, Likert-Skala, Freitext, Mehrfachauswahl).

### Regeln

* Ein answer_set ist eindeutig identifiziert durch:

  * `key`
  * `version`
* answer_sets sind:

  * global
  * unveränderlich
  * versioniert

### Absolute Regel

> Ein bestehendes answer_set **darf niemals verändert werden**.
> Jede Weiterentwicklung erzeugt **eine neue Version**.

Alte Versionen bleiben für den historischen Kontext gültig.

---

## Template

### Definition

Ein **Template** ist eine **Referenzstruktur** für
zukünftige Begehungen.

### Regeln

* Ein Template:

  * gehört zu genau einem Theme
  * gehört zu genau einem Tenant
  * besitzt einen Status:

    * Draft
    * Pending
    * Active
    * Archived
* Ein Template:

  * enthält **keine Antworten**
  * enthält **keine Sessions**

### Zentrale Regel

> Ein Template verändert **niemals die Vergangenheit**.
> Es definiert ausschließlich die Zukunft.

---

## Freigabe (Template-Approval)

### Definition

Die **Freigabe** macht ein Template aktiv und produktiv nutzbar.

### Verpflichtende Effekte

Bei der Freigabe:

1. wird das Template auf `active` gesetzt
2. wird die Template-Version erhöht
3. werden alle zugehörigen Fragen **eingefroren**
   (Snapshot in `fragen_versionen`)
4. zukünftige Begehungen verwenden **diese Version**

### Was niemals passiert

* keine Frage wird gelöscht
* keine bestehende Session wird verändert
* keine Statistik wird rückwirkend neu berechnet

---

## Session (Begehung)

### Definition

Eine **Session** ist eine real durchgeführte Begehung
zu einem konkreten Zeitpunkt durch einen Benutzer.

### Regeln

* Eine Session:

  * referenziert einen Prüfbereich
  * referenziert eine Template-Version
  * enthält **ihre eigenen eingefrorenen Fragen**
* Eine Session ist **unveränderlich**.

### Audit-Regel

> Eine Session ist ein **betrieblicher Nachweis**
> und darf niemals verfälscht werden.

---

## Formular

### Definition

Das **Formular** ist die Eingabemaske einer Session.

### Regeln

* Das Formular:

  * kennt **nur die Session**
  * kennt **keine aktuellen Templates**
  * kennt **keine später geänderten Fragen**
* Antworten werden:

  * an die Session gebunden
  * **nicht** an die globale Frage

---

## Statistiken

### Grundprinzip

> Statistiken messen **Ergebnisse**, nicht Wortlaute.

### Regeln

* Statistiken basieren auf:

  * Antworten
  * Sessions
  * Prüfbereichen
* Änderungen an Fragen:

  * beeinflussen **keine** historischen Statistiken
* Deaktivierte oder ersetzte Fragen:

  * bleiben statistisch erhalten

### Vergleichbarkeit

Zeitliche Vergleiche erfolgen **über Struktur**,
nicht über exakte Frageformulierungen.

---

## Begehungen-Rollen

### QMB

* Zugriff auf:

  * alle Themes
  * alle Templates
  * alle Stati
* Darf:

  * freigeben
  * strukturieren
  * steuern

### Expert

* Zugriff auf:

  * eigene Themes
  * aktive Templates
* Darf:

  * Fragen pflegen
* Darf nicht:

  * freigeben
  * globale Governance verändern

---

## Excel-Import

### Regel

> Excel ist ein **Erfassungswerkzeug**, keine fachliche Autorität.

* Versionsangaben in Excel:

  * sind **Startwerte**
* Das System:

  * verwaltet die tatsächliche Versionierung
  * setzt niemals Versionen zurück

---

## Fachliche Disziplin (nicht verhandelbar)

* Das Datenmodell wird nicht beiläufig verändert
* Neue Geschäftsregeln werden **nicht implizit** eingeführt
* Jede strukturelle Änderung:

  * wird dokumentiert
  * wird bewusst entschieden
  * wird versioniert

---

## SaaS-Stabilitätsgarantie

KANIAN stellt sicher, dass:

* keine Begehung verfälscht wird
* keine Antwort verloren geht
* jede Entscheidung nachvollziehbar bleibt
* Statistiken langfristig konsistent sind

---

## Schlussfolgerung (DNA)

Das Qualitätsradar von KANIAN priorisiert:

* **Stabilität**
* **Nachvollziehbarkeit**
* **fachliche Klarheit**
* **Vertrauen der Kunden**

Flexibilität ist erlaubt –
**aber niemals auf Kosten der Vergangenheit**.

---

Wenn du möchtest, ist der **nächste saubere Schritt**:

➡️ **MCD – Modèle Conceptuel de Données (Datenmodell)**
vollständig konsistent zu diesen Regeln
(Entitäten, Relationen, Kardinalitäten, Invarianten).

Sag einfach Bescheid.
