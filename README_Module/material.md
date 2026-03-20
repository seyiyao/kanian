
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

