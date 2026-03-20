# 🏛 KANIAN – Qualitätsradar Architektur-Invarianten
Status: verbindlich  
Gültig ab: sofort  
Änderungen nur mit Architektur-Review  

---

# 1️⃣ Grundprinzip

Qualitätsradar ist deterministisch aufgebaut.

Template erzeugt.
Frage ist Domain-Objekt.
Identität ist canonical_hash.
Merge ist additiv.
Historie wird nie zerstört.

---

# 2️⃣ Template-Invarianten

## Template = Generator

Ein Template ist kein operatives Objekt.
Ein Template erzeugt operative Fragen.

Template darf:

- ❌ keine aktive Frage verändern
- ❌ keine aktive Frage deaktivieren
- ❌ keine bestehende Frage updaten
- ❌ keine bestehende Frage löschen

Template-Freigabe ist:

→ Insert-only Operation

Umsetzung:

freezeFragenForTemplate()

---

# 3️⃣ Frage = Domain-Objekt

Eine Frage ist revisionsrelevant.

Eine Frage darf:

- versioniert werden
- dupliziert werden
- deaktiviert werden

Eine Frage darf NICHT:

- physisch gelöscht werden
- identitätsverändernd manipuliert werden

Delete wird verhindert durch:

trg_prevent_delete_frage

---

# 4️⃣ Identität = canonical_hash

Identität wird gebildet aus:

mandant_id
frage (normalisiert)
answer_set_key
answer_set_version
pruefbereich_id

Normalisierung:

frage.trim().toLowerCase().replace(/\s+/g, ' ')

Canonical Hash ist:

- deterministisch
- tenant-isoliert
- kontextgebunden

DB-Invariante:

UNIQUE (mandant_id, canonical_hash)
WHERE aktiv = true

---

# 5️⃣ Merge-Strategie

Freigabe = additiv.

Es findet niemals statt:

- UPDATE existierender aktiver Fragen
- DELETE existierender aktiver Fragen
- Reaktivierung alter Fragen

Nur:

INSERT neue Frage
wenn canonical_hash nicht existiert

---

# 6️⃣ Sessions sind template-unabhängig

Session speichert:

frage_uuid

Session speichert NICHT:

template_id

Damit gilt:

Templates können archiviert werden
Sessions bleiben stabil

---

# 7️⃣ Versionierung

Update einer Frage:

1. Snapshot in begehungen_fragen_versionen
2. canonical_hash neu berechnen
3. Update durchführen

Historie bleibt erhalten.

---

# 8️⃣ Multi-Tenant Invariante

Jede Identität ist tenant-isoliert.

Index:

UNIQUE (mandant_id, canonical_hash)
WHERE aktiv = true

Kein globaler Unique-Constraint erlaubt.

---

# 9️⃣ Architektur-Prinzipien

UI zeigt.
Service validiert.
Domain erzwingt Integrität.
Datenbank schützt Invarianten.
Audit dokumentiert Änderungen.

---

# 🔒 Verbotene Umbauten

Folgende Änderungen sind architekturverletzend:

- Entfernen des canonical_hash
- Entfernen des Unique Partial Index
- UPDATE aktiver Fragen durch Template-Freigabe
- Template-FK in Sessions einführen
- Physisches Löschen von Fragen

---

# 🧠 Zusammenfassung

Template = Generator  
Frage = Wahrheit  
Hash = Identität  
Merge = additiv  
Historie = unveränderlich  
Tenant = isoliert  

---

Ende des Dokuments.