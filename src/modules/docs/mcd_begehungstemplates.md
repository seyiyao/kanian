Perfekt. Jetzt machen wir das **sauber, normativ und zukunftsfest**.
Ich gebe dir **das vollständige MCD (Modèle Conceptuel de Données)** **nur für Templates**, exakt **konform zu deinem Regelwerk** – **und mit klaren deutschen Bezeichnungen**, sodass:

* Entwickler
* Auditoren
* Fachanwender (QMB, MDK, Heimaufsicht)

**alle dasselbe verstehen**.

---

# 🧩 MCD — Templates (KANIAN · Qualitätsradar)

## 🎯 Ziel des MCD

Dieses MCD beschreibt **ausschließlich den Lebenszyklus und die Struktur von Templates**:

* Erstellung
* Bearbeitung
* Freigabe
* Versionierung
* Vorschau
* Verwendung in Sessions

❗ **Keine Sessions, keine Antworten, keine Statistiken** – bewusst getrennt.

---

## 🏷️ Grundsatz zur Benennung (Deutsch)

**Regel für Bezeichnungen**

| Typ        | Regel                               |
| ---------- | ----------------------------------- |
| Entitäten  | **Substantiv, Singular**            |
| Relationen | **Verb + Objekt**                   |
| Attribute  | **klar, fachlich, nicht technisch** |
| IDs        | technisch (`uuid`, `id`)            |

👉 **Sprache: Deutsch**
👉 **Keine englischen Mischformen**

---

## 📦 Entität: **Template**

### 🔤 Deutscher Fachbegriff

👉 **Begehungsvorlage**

### Definition

> Eine *Begehungsvorlage* definiert die **Struktur zukünftiger Begehungen**
> für einen klar abgegrenzten fachlichen Bereich (*Theme*).

### Attribute

| Attribut          | Typ         | Pflicht | Bedeutung                           |
| ----------------- | ----------- | ------- | ----------------------------------- |
| `template_id`     | UUID        | ✔       | Eindeutige ID                       |
| `tenant_id`       | UUID        | ✔       | Mandant                             |
| `theme`           | Enum / Text | ✔       | Fachliches Theme                    |
| `status`          | Enum        | ✔       | Draft / Pending / Active / Archived |
| `version`         | Integer     | ✔       | Version der Vorlage                 |
| `erstellt_am`     | Timestamp   | ✔       | Erstellung                          |
| `erstellt_von`    | UUID        | ✔       | Benutzer                            |
| `freigegeben_am`  | Timestamp   | –       | Zeitpunkt der Freigabe              |
| `freigegeben_von` | UUID        | –       | QMB                                 |

---

## 📦 Entität: **Frage (global)**

### 🔤 Deutscher Fachbegriff

👉 **Prüffrage**

### Definition

> Eine *Prüffrage* ist eine **fachliche Bewertungseinheit**,
> unabhängig von Templates oder Sessions.

⚠️ **Global, langlebig, niemals gelöscht**

### Attribute (relevant für Templates)

| Attribut             | Typ     |
| -------------------- | ------- |
| `frage_uuid`         | UUID    |
| `mandant_id`         | UUID    |
| `frage_text`         | Text    |
| `answer_set_key`     | Text    |
| `answer_set_version` | Integer |
| `aktiv`              | Boolean |

---

## 📦 Entität: **Fragenversion (Template-Snapshot)**

### 🔤 Deutscher Fachbegriff

👉 **Prüffragen-Snapshot**

> (alternativ: *Versionierte Prüffrage*)

### Definition

> Ein *Prüffragen-Snapshot* ist die **eingefrorene Version einer Frage**
> zum Zeitpunkt der Template-Freigabe.

📌 **Das ist die Source of Truth für Templates & Sessions**

### Attribute

| Attribut           | Typ       | Bedeutung                   |
| ------------------ | --------- | --------------------------- |
| `snapshot_id`      | UUID      | Intern                      |
| `frage_uuid`       | UUID      | Referenz auf Original       |
| `template_id`      | UUID      | Zugehörige Vorlage          |
| `template_version` | Integer   | Vorlage-Version             |
| `positionsnummer`  | Integer   | Reihenfolge                 |
| `daten`            | JSONB     | Vollständiger Fragenzustand |
| `erstellt_am`      | Timestamp | Snapshot-Zeitpunkt          |
| `erstellt_von`     | UUID      | Freigebender Benutzer       |

---

## 📦 Entität: **Prüfbereich**

### 🔤 Deutscher Fachbegriff

👉 **Prüfbereich**

### Definition

> Ein *Prüfbereich* ist eine fachliche Aggregationseinheit
> für Fragen und Statistiken.

### Relevanz für Templates

✔ Struktur
✔ Statistik
✔ Zugriffsrechte

---

## 📦 Entität: **Theme**

### 🔤 Deutscher Fachbegriff

👉 **Themenbereich**

### Definition

> Ein *Themenbereich* beschreibt einen übergeordneten fachlichen Kontext
> (z. B. Hygiene, Arbeitssicherheit).

---

## 🔗 Relationen (Template-Zentriert)

### 1️⃣ Begehungsvorlage — gehört zu → Themenbereich

```
Begehungsvorlage (n) ── gehört zu ── (1) Themenbereich
```

---

### 2️⃣ Begehungsvorlage — enthält → Prüffragen (logisch)

⚠️ **Nicht physisch**, sondern **über Snapshot**

```
Begehungsvorlage (1)
   └─(bei Freigabe)→ erzeugt → Prüffragen-Snapshots (n)
```

---

### 3️⃣ Prüffrage — wird versioniert zu → Prüffragen-Snapshot

```
Prüffrage (1) ── wird eingefroren als ── (n) Prüffragen-Snapshot
```

---

### 4️⃣ Begehungsvorlage — wird verwendet von → Session

*(nur logisch, keine direkte FK-Kopplung)*

```
Begehungsvorlage (1)
   └─ Version → Session (n)
```

---

## 🔒 Invarianten (NICHT VERHANDELBAR)

### Template

* Eine Begehungsvorlage:

  * verändert **niemals vergangene Sessions**
  * erzeugt **Snapshots bei Freigabe**
  * darf Versionen **nur erhöhen**

---

### Snapshot

* Ein Prüffragen-Snapshot:

  * ist **unveränderlich**
  * ist **audit-relevant**
  * ist **die einzige Quelle** für:

    * Template-Preview (active)
    * Session-Formulare

---

## 🧠 Fachliche Namenskonvention (Empfehlung DB)

| Technisch                     | Fachlich            |
| ----------------------------- | ------------------- |
| `begehung_templates`          | Begehungsvorlage    |
| `begehungen_fragen`           | Prüffrage           |
| `begehungen_fragen_versionen` | Prüffragen_Snapshot |
| `begehungen_session_fragen`   | Session_Prüffrage   |

---

## 🧬 Zusammenfassung (DNA von Templates)

**Templates sind:**

✔ Zukunftsdefinition
✔ versioniert
✔ freigabepflichtig
✔ audit-sicher

**Templates sind nicht:**

❌ Antwortträger
❌ Statistikträger
❌ Session-Container

---

## ➡️ Nächster sinnvoller Schritt

Du kannst jetzt wählen:

1️⃣ **MCD für Sessions (Begehungen)**
2️⃣ **MCD für Statistiken & Auswertungen**
3️⃣ **ER-Diagramm (grafisch, textuell beschrieben)**
4️⃣ **Glossar für Auditoren & Kunden**

Sag einfach **die Nummer** oder **„alles der Reihe nach“**.
