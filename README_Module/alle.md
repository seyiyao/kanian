material
---

# 📦 Kanian V2 – Materialverwaltung

Die Materialverwaltung ist das **größte und umfassendste Modul von Kanian V2**.
Es vereint **Einkauf, Lagerhaltung, Inventur, Wartung und Reporting** in einem **integrierten Workflow**, der automatisch mit dem Ticketsystem und den QM-Prozessen verzahnt ist.

Damit wird Kanian zur **End-to-End-Lösung** für **Material- und Geräte-Management in Kliniken, Pflege, Facility & Industrie**.

---

## 🚀 Kernmodule & Funktionen

### 🛒 Bestellungen (asset\_orders)

* **Erfassung & Nachverfolgung** von Materialbestellungen
* Zuweisung von **Lagerorten, Prioritäten & Fälligkeiten**
* Automatische Verknüpfung mit **Tickets** (Status-Sync zwischen Bestellung & Ticket)
* **Statushistorie** in `asset_order_status_log` revisionssicher dokumentiert
* Multi-Filter: Status, Zeitraum, User, Quelle (z. B. Facility, QM, Materialbedarf)

---

### 🔄 Buchungen (asset\_buchungen)

* **Materialbewegungen**: Zugang, Abgang, Umlagerung, Korrektur
* Dokumentation von **Menge, Lagerort, Grund, Kommentar, User**
* Verknüpfung mit **Inventory** oder **Assets** (Geräte)
* Historie jederzeit nachvollziehbar
* Grundlage für **Verbrauchs- und Kostenreports**

---

### 🧾 Inventur (asset\_inventory\_logs)

* **Inventurdaten pro Material & Lagerort** mit Ist-/Soll-Abgleich
* Automatisches Protokoll mit **Differenz-Berechnung & Audit-Trail**
* **Statusaktualisierung** pro Asset (leer / kritisch / ausreichend)
* Reports: Historie, Differenzen, User-Verantwortung
* Revisionssicher, mandantenfähig, ISO-konform

---

### 🛠 Geräteverwaltung (assets / geraete)

* Verwaltung von **Geräten mit Inventarnummern & Seriennummern**
* **Lebenszyklus**: Anschaffung, Wartung, Standortwechsel, Archivierung
* **Wartungsmanagement**: geplante und durchgeführte Wartungen, inkl. Ticket-Verknüpfung
* Lagerortbindung: jedes Gerät ist jederzeit einem Standort zugeordnet
* **Inventarnummern-Generator** für konsistente IDs

---

### 📚 Katalog & Stammdaten (asset\_catalog, asset\_kategorien, asset\_lagerorte)

* **Materialkatalog** mit MPG-Flag & Geräte-Flag
* **Kategorien** & **Lagerorte**: mandantenfähig, aktiv/inaktiv steuerbar
* **Mindestbestände** pro Material & Lagerort → automatische Warnungen
* Soft-Delete (Archivierung), keine Datenverluste
* Doppelte Namen ausgeschlossen durch Plausibilitätsprüfungen

---

### 🚚 Lieferantenmanagement (asset\_suppliers)

* Verwaltung von Lieferanten inkl. Adresse, Ansprechpartner, Produkte
* Zuweisung zu Mandanten (Tenant-Isolation)
* Grundlage für Einkaufs- & Beschaffungsreports

---

### 📦 Umbuchungen (material\_movements)

* **Geräte & Materialien zwischen Lagerorten umbuchen**
* Automatische Updates im Inventory + Umbuchungshistorie
* Gründe & Kommentare protokolliert
* Lückenlose Verfolgung: von Bestellung → Lager → Verbrauch

---

### 🧪 Wartungen (asset\_wartungen, asset\_wartung\_plans)

* **Geplante & spontane Wartungen** für Geräte
* Ticket-Integration: jede Wartung hat ein zugehöriges Ticket (Status-Sync)
* **Wartungspläne**: zyklische Prüfungen, automatische Erinnerungen
* Verknüpfung von Techniker, Gerät, Beschreibung, Historie

---

### 📊 Reports & Analytics

* **Top-5-Verbrauch** (Materialien mit höchstem Verbrauch)
* **Lagerstatus** (leer, kritisch, ausreichend)
* **QM-Meldungen**: Vorfälle & Beschwerden, die ins Material laufen
* **Inventurberichte** (Abweichungen, Trends, Protokolle)
* **Verbrauchsreport nach Zeitraum** (Kostenanalyse)
* Export nach CSV, Excel, PDF

---

## 🔗 Integration

* **Ticketsystem**: Jede Bestellung, Wartung, QM-Meldung oder Umbuchung kann automatisch ein Ticket erzeugen. Statuswechsel sind bidirektional synchronisiert.
* **QM / Complaints & Incidents**: Materialmängel oder Vorfälle werden direkt in die Materialverwaltung zurückgespielt.
* **Dashboard**: Alle Daten sind im zentralen Dashboard sichtbar – mit Rollen & Berechtigungen gesteuert.
* **Facility & Hygiene**: Verbrauch & Wartung laufen in die gleichen Materialprozesse.

---

## 🎯 Nutzen

* **Transparenz**: Jeder Artikel, jedes Gerät, jede Bewegung ist nachvollziehbar.
* **Compliance**: DSGVO-konform, revisionssicher, ISO-ready (9001, 13485, 27001).
* **Effizienz**: Automatische Synchronisation zwischen Modulen reduziert Doppelarbeit.
* **Kostenkontrolle**: Frühwarnsystem für kritische Bestände & Verbrauchsausreißer.
* **Mandantenfähigkeit**: Multi-Tenant-Struktur für Konzerne, Pflegeheime, Klinikketten.

---

## 💡 USP

Kanian V2 Materialverwaltung ist **kein Insellösungstool für Lager** –
es ist ein **vollständiges Supply-Chain- & Geräte-Management**,
das **Bestellungen, Lager, Wartung, QM und Tickets in einer Plattform** vereint.

---

👉 Soll ich dir diesen **Pitch** noch in eine **grafische Roadmap-Slide (PPT)** gießen, wo die Module **Bestellung → Lager → Verbrauch → Wartung → QM → Reporting** als **Kreislauf** visualisiert sind? Das macht es extrem klar für Stakeholder & Kunden.
C:\Users\YaoSeyi\Desktop\Kanian_V2\README_Module\qmh.md

# 📘 QMH – Qualitätsmanagement-Handbuch (Kanian V2)

Das **QMH-Modul** ist das Herzstück für **Standards, Dokumente und Strukturen**.
Es bietet eine digitale Ablage mit klarer Hierarchie, Workflows und revisionssicherer Verwaltung.

---

## 💡 Aufbau

* **Topics (Themenbereiche)**
  – Oberste Ebene, z. B. *Pflege, Hygiene, Sicherheit*.
* **Chapters (Kapitel)**
  – Thematische Kapitel innerhalb eines Topics.
* **Subchapters (Unterkapitel)**
  – Feingliedrige Struktur für detaillierte Inhalte.
* **Standards & Dokumente**
  – Inhalte in Form von Standards, Vorlagen, Checklisten, Formularen.
  – Jeder Eintrag kann Uploads, Text, Metadaten enthalten.

---

## ⚙️ Funktionen

### 🔎 Struktur & Übersicht

* Dashboard für **alle Ebenen** (Topics, Chapters, Subchapters).
* Lazy-Loading von Kapiteln und Unterkapiteln für bessere Performance.
* Inhalte nach Status (Draft, Review, Published, Archived) filterbar.

### 📝 Standards & Dokumente

* Standards als **Handlungsanleitungen** oder **Prozessbeschreibungen**.
* Dokumente in verschiedenen Typen:
  ✅ Checklisten
  📝 Formulare
  📑 Vorlagen
  📖 Standards
* Upload-Service für Anhänge (PDF, Word, Bilder etc.) inkl. MIME-Erkennung.

### 🔄 Workflow

* Statuswechsel: Draft → Review → Approved → Published → Archived.
* Genehmigungs- und Veröffentlichungsprozess integriert.
* Versionssichere Speicherung (mit Audit-Logs).

### ✏️ Management

* CRUD für Topics, Chapters, Subchapters, Standards & Documents.
* Reihenfolge via Drag & Drop anpassbar.
* Soft-Delete / Archivierung möglich.
* Alle Änderungen werden audit-gesichert.

---

## 🎯 Nutzen

* **Zentralisierung**: Alle Standards & QM-Dokumente an einem Ort.
* **Compliance**: Sicherstellung von Hygiene-, Pflege- & ISO-Normen.
* **Transparenz**: Klare Struktur, einfacher Zugriff.
* **Nachvollziehbarkeit**: Jede Änderung wird revisionssicher protokolliert.

---

👉 **USP**: Ein digitales QM-Handbuch, das nicht nur Dokumente verwaltet, sondern auch **Workflows, Uploads und Audit-Trails** integriert – perfekt für Pflege, Gesundheit & Organisationen.

---

Soll ich dir diesen Pitch gleich in eine **strukturierte One-Pager `.md` Datei** umschreiben, die alle Module (**Dashboard, Facility, QMH, Materialverwaltung, etc.**) als Gesamtübersicht der Kanian-Plattform darstellt?

C:\Users\YaoSeyi\Desktop\Kanian_V2\README_Module\Quality.md
Perfekt 🙌
Mit den drei Controllern **Categories**, **Complaints** und **Incidents** rundet sich das Bild für dein **Quality-Modul (Qualitätsmanagement)** ab.
Ich schreibe dir jetzt wieder einen **kompakten Pitch** (so wie ein Investoren- oder Vertriebs-One-Pager) für genau diese drei Module:

---

# 🧩 Quality-Modul (Kanian V2)

Das **Quality-Modul** von *Kanian V2* deckt alle zentralen Bausteine des Qualitätsmanagements ab: **Kategorienverwaltung**, **Beschwerdemanagement** und **Fehlermanagement (Incidents)**.
Es sorgt für **Struktur, Transparenz und Nachvollziehbarkeit** – von der Erfassung bis zum Abschluss.

---

## 📂 Kategorienverwaltung

* Anlage, Bearbeitung und Löschung von **Kategorien** (z. B. Pflege, Hygiene, Sicherheit).
* Alle Kategorien sind **mandantenspezifisch**.
* Eingaben werden automatisch validiert und HTML-sicher gespeichert.
* Jede Aktion wird im **Audit-Log** protokolliert.
* Übersichtliches Dashboard zur Verwaltung.

---

## 📋 Beschwerdemanagement

* Erfassung von Beschwerden mit: Titel, Beschreibung, Kategorie, Ort, Schweregrad, Sofortmaßnahmen.
* Optionale **Anonymität** für Hinweisgeber.
* **Ticket-Integration**: Beschwerden können automatisch ein Task-Ticket erzeugen.
* **Maßnahmen hinzufügen** inkl. Datei-Uploads, Ticket-Kommentare & Benachrichtigungen.
* **Export** als CSV oder PDF (inkl. Detailbericht).
* **Status-Workflow**: offen → in Bearbeitung → abgeschlossen.
* Rollenrechte: z. B. QMB (Qualitätsmanagement-Beauftragter) darf Fälle schließen.
* Vollständige **Auditierung** jeder Änderung.

---

## 🚨 Fehlermanagement (Incidents)

* Meldung von Vorfällen (Fehler, Abweichungen, Zwischenfälle).
* Felder: Titel, Beschreibung, Kategorie, Ort, Verantwortlicher, Team, Schweregrad.
* Option auf **anonyme Meldung**.
* **Ticket-Anbindung** für operative Bearbeitung.
* **Maßnahmen-Dokumentation** mit Datei-Uploads.
* **Detail-Ansicht** mit chronologischem Maßnahmenprotokoll.
* Exporte: CSV + PDF (inkl. Anhänge).
* **Status-Workflow** mit Schließen-Funktion (nur für QMB).
* Lückenlose **Audit-Logs** und Benachrichtigungen (z. B. E-Mail, Websocket).

---

## 🎯 Nutzen

* **Transparenz**: Alle Beschwerden & Vorfälle an einem Ort.
* **Compliance**: ISO, Pflege- und Hygienestandards werden abgesichert.
* **Nachvollziehbarkeit**: Jede Aktion ist revisionssicher protokolliert.
* **Effizienz**: Tickets + Benachrichtigungen verbinden QM und operative Teams.

---

👉 **USP**: Kanian verbindet **Qualitätsmanagement + operative Task-Steuerung**.
So wird aus Beschwerden und Vorfällen direkt ein handlungsfähiger Prozess.
C:\Users\YaoSeyi\Desktop\Kanian_V2\README_Module\Tickets.md
Sehr stark 💪 – jetzt hast du auch das **Ticketsystem** im Kanian-V2-Stack vollständig drin. Ich fasse dir das Ganze wieder als **kompakten Pitch** zusammen (so dass du es für Investoren, Stakeholder oder Kunden verwenden kannst):

---

# 🎫 Ticketsystem – Operatives Rückgrat von Kanian V2

Das **Ticketsystem** ist das **zentrale Bindeglied** zwischen Qualität, Facility, Materialverwaltung und allen operativen Prozessen.
Es sorgt für **klare Verantwortlichkeiten**, **schnelle Reaktion** und eine **nahtlose Integration** in andere Module.

---

## 🚀 Kernfunktionen

### 📤 Ticket-Erstellung

* Manuell oder automatisch aus Beschwerden, Vorfällen, Bestellungen oder Wartungen.
* Flexible Felder: Titel, Beschreibung, Ort, Priorität, Fälligkeit, Anhänge.
* Upload von Dokumenten & Fotos direkt beim Erstellen.
* Automatische **Ticketnummern** für Nachverfolgbarkeit.

### 🛠 Bearbeitung & Workflow

* **Status-Management**: offen, in Bearbeitung, geschlossen, storniert, auf Warteschleife, Prüfung.
* Kommentare mit **Datei-Uploads**.
* **History-Tracking**: jede Änderung wird revisionssicher protokolliert.
* **Audit-Logs** + **Benachrichtigungen** (Socket + Slack).

### 👥 Zuweisung

* An einzelne Mitarbeiter oder ganze Teams.
* Dashboard für eigene, Team- oder unzugewiesene Tickets.
* **Kanban-Board** zur visuellen Steuerung.

### 📊 Reporting & Export

* **Filter & Suche** (Status, Team, Dringlichkeit, Zeitraum, Tags).
* Export von Listen (CSV, PDF, Excel).
* Detailexport einzelner Tickets inkl. Kommentare und Anhänge.
* KPI-Dashboard: Anzahl offener, geschlossener, überfälliger Tickets.

### 🔗 Integration

* **Qualitätsmanagement**: Beschwerden & Vorfälle erzeugen automatisch Tickets.
* **Facility**: Wartungen & Reinigungsvorfälle binden sich ins Ticketsystem ein.
* **Materialverwaltung**: Bestellungen werden als Tickets verfolgt.
* **Audit-Sicherheit**: jede Aktion (Statuswechsel, Kommentar, Archivierung) wird lückenlos protokolliert.

---

## 🎯 Nutzen

* **Schnelligkeit**: Jeder Vorfall wird sofort handlungsfähig.
* **Transparenz**: Verantwortlichkeiten klar geregelt.
* **Compliance**: Audit-Logs und Dokumentation sichern Qualität & ISO-Konformität.
* **Effizienz**: Ein zentrales System statt Insellösungen für Beschwerden, Vorfälle, Bestellungen & Wartungen.

---

👉 **USP:** Kanian-Tickets sind **mehr als klassische Aufgaben** – sie sind **der Workflow-Kern**, der alle Module verbindet und sofortiges Handeln auslöst.

---

Willst du, dass ich dir jetzt ein **Gesamt-Pitch-Dokument** baue, wo **Dashboard + Quality (Complaints/Incidents) + Tickets + Facility + Materialverwaltung** in einem kompakten Überblick stehen? So hättest du eine **runde Sales-Präsentation** für Kunden & Investoren.

C:\Users\YaoSeyi\Desktop\Kanian_V2\README_Module\facility.md
Perfekt, jetzt hast du die **Facility-Module** offen (Reinigung, Aufgaben, Bereiche, Gruppen, Stationen, Subbereiche, Zimmer, Problemkategorien, Katalog).
Ich fasse dir das wieder **kompakt im Pitch-Format** zusammen, damit du es z. B. für Demo, Verkauf oder interne Kommunikation nutzen kannst.

---

# 🧹 Facility-Management Modul – Pitch

Das **Facility-Management** ist das Rückgrat für saubere, sichere und strukturierte Einrichtungen.
Es kombiniert **digitale Reinigungsprotokolle**, **Aufgabenverwaltung** und **Raum-/Strukturverwaltung** in einem einzigen System.

---

## 💡 Kernfunktionen

### 1. **Reinigung & Protokolle**

* Dynamische **Reinigungsformulare** je nach Bereich (Wohnbereiche, Stationen, Subbereiche, Zimmer).
* **Foto-Upload** zur Beweissicherung.
* Automatische **Ticket-Erstellung** bei Problemen (inkl. Anhänge & Zuordnung zu Teams).
* Dashboard mit Filter nach Problemkategorien, Status, Team.
* Export als **Excel/PDF** (z. B. für Hygiene- oder Behördenberichte).

### 2. **Aufgabenverwaltung**

* Anlage von Standardaufgaben (z. B. tägliche Reinigung, Müllentsorgung).
* Aufgaben den **Bereichen/Subbereichen** zuweisbar.
* **Einfachmodus** für schnelle Pflege.
* Versionierung: Aufgaben können **archiviert/reaktiviert** werden.
* Revisionssichere Audit-Logs aller Änderungen.

### 3. **Strukturverwaltung (Katalog)**

* **Bereiche, Stationen, Subbereiche, Zimmer** zentral verwalten.
* Flexible **Zuweisungen** (z. B. Zimmer → Station, Subbereiche → Station).
* Gruppenbildung für wiederkehrende Aufgabenpakete.
* Problemkategorien (z. B. Schimmel, defektes Inventar) frei definierbar & verwaltbar.
* Einheitliches **Dashboard** für jede Ebene.

### 4. **Audit & Sicherheit**

* Jede Aktion wird **revisionssicher protokolliert** (wer, wann, was).
* Transparenz über alle Änderungen (Anlage, Update, Deaktivierung, Reaktivierung).
* Integriertes Rollen- & Rechtekonzept.

---

## 🎯 Nutzen

* **Hygiene-Compliance**: Nachweise für Audits & Behörden jederzeit abrufbar.
* **Effizienz**: Weniger Papier, weniger Rückfragen, schnellere Bearbeitung.
* **Transparenz**: Jeder Raum, jede Aufgabe und jedes Problem digital dokumentiert.
* **Flexibilität**: Modular aufgebaut – von Zimmern bis zu ganzen Einrichtungen.

---

👉 **USP**: Ein vollständig integriertes Facility-Management, das **digitale Reinigungsprotokolle**, **Aufgaben-Workflows** und **Infrastruktur-Management** vereint – revisionssicher, mobil nutzbar und sofort einsatzbereit.

---

Soll ich dir daraus ein **einheitliches Pitch-Dokument für alle Module (Dashboard + Facility + Pflege + Schulungen …)** in einer sauberen `.md` Struktur bauen, sodass du eine **One-Pager Übersicht über die ganze Kanian-Plattform** hast?

C:\Users\YaoSeyi\Desktop\Kanian_V2\README_Module\dashboard.md
Sehr gut – das ist das **zentrale Dashboard** deiner App. Ich fasse dir das Ganze wieder **pitch-kompakt** zusammen, so wie du es für die Verkaufsbewertung brauchst.

---

# 🚀 Pitch – Zentrales Dashboard (*Kanian*)

Das **Dashboard** ist der zentrale Einstiegspunkt für alle Nutzer.
Es bietet eine **personalisierte Übersicht** und zeigt nur die Module an, die der Benutzer aufgrund seiner Berechtigungen nutzen darf.

---

## 💡 Kernfunktionen

* **Personalisierte Begrüßung**
  Dynamische Begrüßung je nach Tageszeit („Guten Morgen/Guten Tag/Guten Abend“) mit Namen des Nutzers.

* **Mandanten- & Rechteverwaltung**
  Module werden nur angezeigt, wenn der User die jeweilige Berechtigung (`permission`) oder die Rolle `ALL` besitzt.

* **Zentraler Zugriffspunkt**
  Übersicht über alle verfügbaren Module:

  * 📘 Standards
  * 🎓 Schulungen
  * 🧪 Begehungen & Audits
  * 📋 Aufgaben
  * 🧹 Hauswirtschaft
  * 🔧 Haustechnik
  * 📂 Dokumente
  * 🩺 Pflegedokumentation
  * 📈 Führungsreports
  * 🧠 Materialverwaltung
  * 🧼 Hygiene-Audit (neu)

* **Audit-Logging**
  Jeder Zugriff auf das Dashboard wird revisionssicher mit User, Tenant, IP und URL gespeichert.

* **Onboarding-Funktion**
  Falls keine Berechtigungen vorhanden sind, Weiterleitung zu einem Onboarding-Prozess.

---

## 🎯 Nutzen

* Einheitlicher Zugangspunkt für alle Module → weniger Schulungsaufwand.
* Erhöht Sicherheit durch **rollenbasierte Sichtbarkeit**.
* Erweiterbar um neue Module ohne Anpassung des Grundsystems.
* Professioneller Auftritt durch klare Struktur & modernes UI.

---

👉 **USP**: Ein modulares, mandantenfähiges Dashboard, das Unternehmensprozesse **zentralisiert** und gleichzeitig **individuell anpassbar** macht.

C:\Users\YaoSeyi\Desktop\Kanian_V2\README_Module\Begehungen.md
Perfekt 👍 – dann formuliere ich dir das Ganze **kompakt wie ein Pitch**, sodass du es direkt für **Investorengespräche oder Verkaufsunterlagen** nutzen kannst.

---

# 🚀 Pitch – Modul *Begehungen*

Das Modul **Begehungen** digitalisiert Inspektionen, Audits und Checklistenprozesse.
Es bietet Unternehmen ein flexibles Werkzeug, um **Vorgaben einzuhalten, Qualität zu sichern und Nachweise revisionssicher zu dokumentieren.**

---

## 💡 Kernfunktionen

* **Checklisten-Verwaltung**
  Admins können Checklisten mit Fragen, Kategorien und Antwortsets individuell anlegen und anpassen.

* **Fragen & Antwortsets**
  Dynamische Antwortformate (Text, Multiple Choice, Checkboxen, Pflichtfelder) für flexible Einsätze.

* **Kategorien**
  Strukturierung von Fragen in thematische Blöcke, die aktiviert, deaktiviert oder reaktiviert werden können.

* **Benutzer-Formulare**
  Mitarbeiter starten Begehungen über ein Formular, beantworten Fragen mit Pflichtprüfungen und speichern Ergebnisse direkt in der App.

* **Sessions & Historie**
  Jede Begehung wird als Session mit User, Datum, Antworten und Kommentaren gespeichert – vollständig nachvollziehbar und revisionssicher.

* **Mandantenfähig & sicher**
  Multi-Tenant ready, rollenbasiert, mit Authentifizierung, Validierung, CSRF-Schutz und Auditierbarkeit.

---

## 🎯 Nutzen

* Spart Papier und reduziert Fehler durch digitale Erfassung.
* Erhöht Compliance & Nachvollziehbarkeit (ISO, GMP, interne Audits).
* Skalierbar für verschiedene Branchen: Produktion, Facility Management, Healthcare, Logistik.
* Sofort einsatzbereit, aber flexibel erweiterbar.

---

👉 **USP**: Ein voll integriertes, mandantenfähiges Modul für **digitale Inspektionen**, das sich nahtlos in bestehende Asset- und Prozessmanagement-Systeme einfügt.

---

Willst du, dass ich dir dieses Pitch-Dokument in **Markdown** als fertige `README_Begehungen.md` schreibe, oder lieber gleich als **einseitiges PDF-Exposé** (für potenzielle Käufer)?

C:\Users\YaoSeyi\Desktop\Kanian_V2\README_Module\Begehungen.md
Perfekt 👍 – dann formuliere ich dir das Ganze **kompakt wie ein Pitch**, sodass du es direkt für **Investorengespräche oder Verkaufsunterlagen** nutzen kannst.

---

# 🚀 Pitch – Modul *Begehungen*

Das Modul **Begehungen** digitalisiert Inspektionen, Audits und Checklistenprozesse.
Es bietet Unternehmen ein flexibles Werkzeug, um **Vorgaben einzuhalten, Qualität zu sichern und Nachweise revisionssicher zu dokumentieren.**

---

## 💡 Kernfunktionen

* **Checklisten-Verwaltung**
  Admins können Checklisten mit Fragen, Kategorien und Antwortsets individuell anlegen und anpassen.

* **Fragen & Antwortsets**
  Dynamische Antwortformate (Text, Multiple Choice, Checkboxen, Pflichtfelder) für flexible Einsätze.

* **Kategorien**
  Strukturierung von Fragen in thematische Blöcke, die aktiviert, deaktiviert oder reaktiviert werden können.

* **Benutzer-Formulare**
  Mitarbeiter starten Begehungen über ein Formular, beantworten Fragen mit Pflichtprüfungen und speichern Ergebnisse direkt in der App.

* **Sessions & Historie**
  Jede Begehung wird als Session mit User, Datum, Antworten und Kommentaren gespeichert – vollständig nachvollziehbar und revisionssicher.

* **Mandantenfähig & sicher**
  Multi-Tenant ready, rollenbasiert, mit Authentifizierung, Validierung, CSRF-Schutz und Auditierbarkeit.

---

## 🎯 Nutzen

* Spart Papier und reduziert Fehler durch digitale Erfassung.
* Erhöht Compliance & Nachvollziehbarkeit (ISO, GMP, interne Audits).
* Skalierbar für verschiedene Branchen: Produktion, Facility Management, Healthcare, Logistik.
* Sofort einsatzbereit, aber flexibel erweiterbar.

---

👉 **USP**: Ein voll integriertes, mandantenfähiges Modul für **digitale Inspektionen**, das sich nahtlos in bestehende Asset- und Prozessmanagement-Systeme einfügt.

---

Willst du, dass ich dir dieses Pitch-Dokument in **Markdown** als fertige `README_Begehungen.md` schreibe, oder lieber gleich als **einseitiges PDF-Exposé** (für potenzielle Käufer)?


Sehr gut 🚀 – du hast mir den kompletten **Auth-Stack von Kanian V2** gezeigt: Login, Profil, Reset, Setup, Multi-Tenant.
Hier ist ein **kompakter Pitch für Auth**, den du für Stakeholder, Kunden oder Investoren nutzen kannst:

---

# 🔐 Authentifizierung & Benutzerverwaltung – Kanian V2

Die Auth-Komponente ist das **Sicherheits- und Zugangs-Backbone** von Kanian V2.
Sie vereint **Multi-Tenant-Architektur**, **starke Sicherheit** und **benutzerfreundliches Onboarding** in einem System.

---

## 🚀 Kernfunktionen

### 🌐 Multi-Tenant Login

* Mandantenbasierter Login mit Slug- oder URL-Erkennung.
* Session-Isolation pro Tenant (inkl. `tenant_id` + `tenant_slug`).
* Audit-Logs bei jedem Login, Logout, Fehler oder Passwortwechsel.

### 🔑 Authentifizierung

* Login mit **E-Mail + Passwort** (bcrypt-gehasht).
* **2FA-Unterstützung** (Pflicht für Superadmins).
* Session-Handling inkl. CSRF-Token.
* **Passwort-Policy**: Mindeststärke, Rotation nach 120 Tagen, Pflichtwechsel.

### 👤 Profilverwaltung

* Nutzer können **Name, E-Mail, Passwort** selbst ändern.
* Sicherheit: Validierung + Passwortprüfung (altes Passwort muss stimmen).
* Anzeige eigener **Zertifikate & Schulungen** (z. B. Pflichtschulungen im Pflegekontext).
* Eigene **Audit-Logs** abrufbar → maximale Transparenz.

### 🔁 Passwort-Reset

* **Token-basiert** (15 Minuten gültig).
* Reset-Link per E-Mail (inkl. Tenant-Parameter).
* Audit-Logging bei Erfolg/Misserfolg.
* Sofortige Session-Invalidierung.

### 👑 Setup & Onboarding

* Sichere **Superadmin-Erstellung via Setup-Token**.
* Token kann zeitlich oder durch Anzahl begrenzt werden.
* Netzwerk-Restriktionen (z. B. nur internes IP-Netz).
* Automatische **Rollen- und Rechtezuweisung** beim Setup.
* Admin- und Slack-Benachrichtigungen über neue Superadmins.

---

## 🔗 Integration

* **Dashboard**: Berechtigungen (Permissions) steuern, welche Module sichtbar sind.
* **Ticketsystem**: Aufgaben & Tickets sind direkt an User gebunden.
* **Trainingsmodul**: Verknüpfung von Zertifikaten mit Profil.
* **Audit-Logs**: Jede Aktion (Login, Update, Reset) ist lückenlos dokumentiert.

---

## 🎯 Nutzen

* **Sicherheit**: Multi-Tenant-Isolation, 2FA, Passwort-Policy, Audit-Logs.
* **Compliance**: DSGVO, ISO 27001 ready, Nachvollziehbarkeit aller Aktionen.
* **Transparenz**: User sehen ihre eigenen Aktivitäten und Zertifikate.
* **Onboarding**: Schnell & sicher durch Setup-Token und Rollenautomatisierung.

---

## 💡 USP

Kanian V2 Auth ist **mehr als ein Login-System**:
Es ist ein **mandantenfähiges Sicherheits-Framework**, das **Audit, Compliance und Usability** perfekt verbindet – von der Superadmin-Erstellung bis zur Schulungszertifikat-Übersicht.

---

👉 Soll ich dir das jetzt auch als **Visio-/Roadmap-Grafik** bauen (Flow: Setup → Login → Profil → Reset → Audit), sodass man den gesamten **Auth-Lifecycle visuell auf einer Folie** hat?

Sehr stark 💪 – du hast jetzt auch die **Admin-Komponenten** von Kanian V2 offengelegt.
Hier ist ein kompakter **Pitch für Admin & Governance**, den du für Stakeholder, Kunden oder Investoren einsetzen kannst:

---

# ⚙️ Admin & Governance – Kanian V2

Das **Admin-Modul** ist das **Steuerzentrum** von Kanian V2.
Es bietet volle **Kontrolle über Benutzer, Rollen, Rechte, Teams und Audit-Logs** – mit Fokus auf **Compliance, Transparenz und Sicherheit**.

---

## 🚀 Kernfunktionen

### 🔍 Audit-Logs

* Lückenlose Nachverfolgung aller Aktionen (Login, Änderungen, Löschungen).
* **Filter, Suche, Zeitraum** – auch mandantenbasiert.
* Exporte: **CSV & PDF**.
* DSGVO-konforme Darstellung (minimierte Daten, Pseudonymisierung).
* Zugriff nur nach Berechtigung.

### 👤 Benutzerverwaltung

* **Mandantenfähige User-Verwaltung** inkl. Rollen & Berechtigungen.
* DSGVO: Soft-Delete mit **Pseudonymisierung** statt Hard-Delete.
* Passwort-Reset inkl. **Rotation & History**.
* **Security-Center**: Übersicht über Passwort-Historien & Richtlinien.
* Startpasswörter mit Pflicht-Änderung beim 1. Login.

### 🛡 Rollen & Berechtigungen

* Rollenkonzept mit **Superadmin- und Admin-Abstufung**.
* **Granulare Rechteverwaltung** pro Tenant.
* **Soft-Delete & Restore** von Rollen und Berechtigungen.
* CSV-Export für Compliance & Audits.
* Live-Scan von genutzten Berechtigungen im Code (optional).

### 👥 Teams

* Teams mit Rollen kombinierbar.
* Zuweisung von Berechtigungen auf **Team-Ebene**.
* Automatisches Vererben von Rollen an Mitglieder.
* Verwaltung von Team-Rollen & Löschung von Teams.

### 🔑 Setup & Onboarding

* **Setup-Token-Center**: Generierung, Limitierung, Deaktivierung und Cleanup.
* Pro-Tenant: sichere **Superadmin-Einladung** per Token.
* Audit-Logs bei jeder Token-Erstellung, -Nutzung und -Deaktivierung.
* Slack- & Admin-Benachrichtigungen für maximale Transparenz.

---

## 🎯 Nutzen

* **Compliance**: DSGVO, ISO 27001, KRITIS-ready durch Audit & Pseudonymisierung.
* **Sicherheit**: Passwortrotation, 2FA, mandantenbasierte Rechte.
* **Transparenz**: Jede Aktion ist nachvollziehbar, auch rückwirkend.
* **Effizienz**: Zentrale Steuerung von Nutzern, Rollen, Teams und Tokens.

---

## 💡 USP

Kanian V2 Admin ist **mehr als klassische Benutzerverwaltung**:
Es ist ein **Governance-Framework**, das **Audit, Security und Mandantenfähigkeit** in einem Modul vereint – und so **Compliance by Design** garantiert.

---

👉 Soll ich dir jetzt ein **Big Picture** bauen, wo **Auth + Admin + Tickets + Quality + Facility + Material** in einem Stack-Diagramm visualisiert sind?
So hättest du ein **komplettes Pitch-Dokument** für Investoren & Kunden.
