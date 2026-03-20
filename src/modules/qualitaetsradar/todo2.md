# 📌 Phase 1 – UX & Mobile Fit (0–2 Monate)

👉 Ziel: Dein Modul wird **mobile-first, offline-fähig und moderner** – ohne den gesamten Tech-Stack auf einmal umbauen zu müssen.

---

## 🔹 Schritt 1: Analyse & Vorbereitung

1. **Inventur der Views**:

   * `views/fragebogen/*.ejs` (Checklisten-Erstellung)
   * `views/audits/*.ejs` (Audit-Durchführung)
   * `views/massnahmen/*.ejs` (Maßnahmenübersicht)

   → Identifizieren: Welche Screens sind kritisch für Mobile (Audit-Formulare, Maßnahmen-Tickets).

2. **API-Check**: Prüfen, ob die Controller (`controllers/fragebogen.js`, `controllers/audits.js`) die Daten so bereitstellen, dass sie auch von einer mobilen UI/PWA konsumiert werden können.

**Was ich von dir brauche:**
👉 Screenshots oder kurze Beschreibung: Welche Views nutzen deine Auditoren **täglich im Feld**? (Priorisierung: Formulare? Maßnahmen? Exporte?)

---

## 🔹 Schritt 2: Mobile-First Redesign (Responsive)

1. **CSS-Framework einführen**: TailwindCSS (oder Bootstrap 5, falls lieber klassisch).

   * Vorteil: sofort mobile-fähig, ohne Frontend-Framework-Wechsel.
2. **Audit-Flow verbessern**:

   * Progressbar (Fragen beantwortet / Gesamt).
   * Buttons groß & touch-freundlich.
   * Statusanzeige (Farben: OK/Problem/Gefahr).

**Betroffene Dateien:**

* `views/audits/view.ejs` (Audit-Durchführung, Progressbar & Statusfarben)
* `views/fragebogen/edit.ejs` (Checklisten-Builder, responsive Table → Cards)
* `public/css/main.css` (Tailwind/Bootstrap Integration)

---

## 🔹 Schritt 3: Offline-Funktionalität (PWA)

1. **Service Worker hinzufügen**

   * Cacht Fragen (`fragebogen`), Antwortsets (`antwortsets`) und Kategorien (`kategorien`).
   * Offline-Modus → Audit kann auch ohne Netz durchgeführt werden.
2. **Sync-Endpunkt einbauen**

   * API-Route: `/api/audits/sync` → sammelt lokal gespeicherte Antworten und pushed sie nach Online-Rückkehr.

**Betroffene Dateien:**

* `frontend/service-worker.js` (neu)
* `controllers/audits.js` (neuer Sync-Endpoint)
* `models/antworten.js` (Kennzeichnung: `synced = true/false`)

---

## 🔹 Schritt 4: Checklisten-Builder verbessern (Drag&Drop)

1. **Drag&Drop Fragen / Kategorien** (Sortierung ändern).

   * Lib: Sortable.js oder React DnD (falls später React geplant).
2. **Preview-Modus für Checklisten** → Admin sieht, wie das Formular am Handy aussieht.

**Betroffene Dateien:**

* `views/fragebogen/edit.ejs` → Drag&Drop-Integration
* `controllers/fragebogen.js` → Speicherung Reihenfolge

---

## 🔹 Schritt 5: Test & Rollout

1. **Test-Szenarien definieren:**

   * Audit offline starten → Daten eingeben → Online sync.
   * Maßnahmen mobil erstellen → Anhänge hochladen.
   * Checkliste im Admin-Bereich mobil bedienen.

2. **Pilotgruppe:** 2–3 Nutzer testen auf echten Geräten (Smartphone/Tablet).

3. **Feedback einarbeiten.**

---

# 📊 Ergebnis nach Phase 1

* Auditoren können **mobil & offline** Audits durchführen.
* Admins haben **einfache, touch-fähige Checklistenverwaltung**.
* Deine Lösung wirkt deutlich moderner und konkurrenzfähiger (UX/UI-Score steigt auf 3,5–4 Sterne).

---

# ✅ Was ich konkret von dir brauche

1. **Priorisierung:**

   * Welche 2–3 Screens sollen **zuerst mobil/modernisiert** werden? (z. B. Audit-Formular, Maßnahmen-Detail, Checklisten-Builder).
2. **Technische Entscheidung:**

   * Willst du **kurzfristig EJS responsive machen** (schneller, weniger Aufwand) oder **direkt in React/Vue** investieren (zukunftssicherer, mehr Aufwand)?
3. **Designrichtung:**

   * Willst du **minimalistisch/funktional** (ähnlich iAuditor/Lumiform) oder **optisch hochwertig** (Material Design, Card-UI, Icons)?

---

👉 Soll ich dir diesen Plan auch für **Phase 2 (Collaboration & Team-Funktionen)** so detailliert runterbrechen, oder willst du, dass wir erstmal **Phase 1 konkret durchplanen mit Aufwandsschätzung (Tage/Wochen je Schritt)**?
