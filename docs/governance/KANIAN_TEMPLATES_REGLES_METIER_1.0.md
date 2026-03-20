# 📘 KANIAN – Governance-Regeln für Templates (verbindlich)

Diese Regeln gelten architekturweit und dürfen bei Umbauten nicht verletzt werden.

---

# 1️⃣ Grundprinzip: Template ist Generator, nicht Domain-Objekt

**Definition**

Ein Template:

* ist ein Entwurfscontainer
* erzeugt Fragen
* besitzt keine operative Relevanz
* darf nie direkt in Sessions, Antworten oder Maßnahmen referenziert werden

**Verboten:**

* ❌ FK von Session auf Template
* ❌ FK von Antwort auf Template
* ❌ FK von Maßnahme auf Template
* ❌ Template-UUID in operativen Tabellen

**Erlaubt:**

* Template referenziert Fragen (Draft-Kontext)
* Template besitzt Status (draft/active/archived)
* Template versioniert sich selbst

---

# 2️⃣ Identität einer Frage ist unveränderlich

Die Identität einer Frage ist ausschließlich definiert durch:

```
mandant_id
frage (normalisiert)
answer_set_key
answer_set_version
pruefbereich_id
```

→ abgebildet durch `canonical_hash`

Regel:

> Zwei aktive Fragen mit identischem canonical_hash dürfen niemals existieren.

Technisch abgesichert durch:

```sql
UNIQUE (canonical_hash) WHERE aktiv = true
```

Diese Regel darf niemals entfernt werden.

---

# 3️⃣ Templates dürfen nur additiv wirken

Beim Freigeben eines Templates gilt:

* Bestehende aktive Fragen bleiben unverändert.
* Neue Fragen werden eingefügt.
* Bereits existierende identische Fragen werden ignoriert.
* Kein Update.
* Kein Delete.
* Kein Override.

Formell:

> Template-Freigabe ist ein idempotenter Merge-Vorgang.

---

# 4️⃣ Template-Freigabe ist deterministisch

Mehrfaches Freigeben desselben Templates muss:

* zum gleichen operativen Zustand führen
* keine zusätzlichen Duplikate erzeugen
* keine bestehende Frage verändern

---

# 5️⃣ Sessions sind vollständig unabhängig von Templates

Sessions referenzieren ausschließlich:

```
begehungen_session_fragen.frage_uuid
```

Regel:

> Eine Session darf durch Template-Änderungen niemals beeinflusst werden.

---

# 6️⃣ Fragen sind revisionsrelevante Domain-Objekte

Eine Frage:

* darf nicht physisch gelöscht werden
* darf nur soft-deaktiviert werden (`aktiv = false`)
* besitzt Versionierung
* ist auditpflichtig

Template darf:

* keine bestehende aktive Frage mutieren

---

# 7️⃣ Versionierungsregel

Wenn eine strukturelle Änderung an einer Frage erfolgt (z. B. answer_set, pruefbereich):

→ neue UUID
→ alte Frage bleibt bestehen
→ Versionierung wird erzeugt

Template-Freigabe darf keine strukturellen Änderungen an existierenden Fragen durchführen.

---

# 8️⃣ Prüfbereich-Schutz

Eine Frage gehört immer zu genau einem Prüfbereich.

Template darf:

* keine bestehende Frage in einen anderen Prüfbereich verschieben
* keine bestehende Frage thematisch umhängen

---

# 9️⃣ Mandanten-Isolation ist absolut

Template-Freigabe darf nur innerhalb des Mandanten wirken.

Keine:

* cross-tenant merges
* cross-tenant hash-Vergleiche
* cross-tenant Versionierungen

---

# 🔟 Audit-Pflicht

Jede Template-Freigabe muss:

* Anzahl eingefügter Fragen loggen
* Anzahl ignorierter Fragen loggen
* Template-Version loggen

Damit ist später nachvollziehbar:

> Welche Fragen wurden durch welches Template eingeführt.

---

# 🧠 Stabilitätsprinzip

Nach diesen Regeln gilt:

* Templates sind austauschbar.
* Fragen sind stabil.
* Sessions sind immun.
* UUIDs sind unverrückbar.
* Identität ist hash-basiert.
* Merge ist additiv.
* System ist deterministisch.

---

# 🏛 Architekturelle Einordnung

Du hast damit:

* Immutable Domain-Identität
* Snapshot-Versionierung
* Soft-Delete-Strategie
* Idempotente Generierung
* Multi-Tenant-Isolation
* Audit-Trail

Das ist exakt das, was man in:

* Qualitätsmanagement
* Pflege-Dokumentation
* ISO-Systemen
* Governance-getriebenen SaaS-Lösungen

braucht.

---

# 📌 Wichtige Meta-Regel

Diese Governance-Regeln sind wichtiger als jede konkrete Implementierung.

Wenn in 2 Jahren jemand:

* Templates umbaut
* Frage-Logik erweitert
* Prüfbereiche ändert

muss er diese Regeln respektieren.

Das ist deine Sicherheitsleine.

---

Wenn du willst, machen wir als nächsten Schritt:

**Formale Dokumentationsstruktur für dein Architekturhandbuch**,
damit das nicht nur hier steht, sondern offiziell verankert wird.

Sag einfach:

👉 „Architektur-Dokument strukturieren“
