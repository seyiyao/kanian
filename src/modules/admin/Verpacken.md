Perfekt.
Hier ist der **vollständige, saubere ToDo-Plan** für ein **separates Admin-/Superadmin-Dashboard**, **B2B- & Prod-ready**, **ohne dein bestehendes Rollen-/Permission-Modell zu beschädigen**.

Ich gliedere es **phasenweise**, und **jede Phase nennt exakt die betroffenen Dateien + konkrete Aktionen**.

---

# 🎯 ZIELARCHITEKTUR (Kurz)

| Typ                    | Einstieg     | Zweck                            |
| ---------------------- | ------------ | -------------------------------- |
| **Fachuser**           | `/dashboard` | Arbeiten (Begehungen, Tickets)   |
| **Admin / Superadmin** | `/admin`     | Benutzer, Rollen, Rechte, System |
| **Core (Owner)**       | `/core/*`    | Plattform / Mandanten            |

➡️ **Admin/Superadmin sehen KEIN Fach-Dashboard mehr.**

---

# 🧱 PHASE 1 – Entscheidung & Leitplanken (konzeptionell, kein Code)

## Ziel

Klare Trennung von **Fach-Dashboard** und **Admin-Zentrale**

### Regeln (ab jetzt verbindlich)

* `dashboard` = **nur Fachanwender**
* `admin` = **Haupt-Dashboard für Admin & Superadmin**
* Admins brauchen **keine** `module.*` Rechte
* Superadmin ≠ Fachanwender

➡️ **Kein Code anfassen, nur Verständnis fixieren**

---

# 🔐 PHASE 2 – Login-Flow sauber trennen (KRITISCH)

## Datei

```
src/modules/auth/controllers/auth.controller.js
```

## Aufgabe

Admin & Superadmin **direkt zur Admin-Zentrale leiten**, nicht zum Fach-Dashboard.

---

### 🔁 ERSETZEN

#### ❌ ALT

```js
if (req.session.user.role === 'superadmin') {
  return req.session.save(err => {
    if (err) return next(err);
    return res.redirect('/dashboard');
  });
}
```

#### ✅ NEU

```js
if (req.session.user.role === 'superadmin') {
  return req.session.save(err => {
    if (err) return next(err);
    return res.redirect('/admin');
  });
}
```

---

### Ergebnis

* Kein leeres Dashboard mehr
* Admin landet **immer sinnvoll**
* Kein Permission-Hack nötig

---

# 🧭 PHASE 3 – Fach-Dashboard vor Admins schützen

## Datei

```
src/modules/dashboard/controllers/dashboard.controller.js
```

## Aufgabe

Admins/Superadmins **dürfen das Fach-Dashboard nicht betreten**

---

### 🔁 AM ANFANG der Controller-Funktion ergänzen

```js
// 🚫 Admin & Superadmin haben kein Fach-Dashboard
if (user.role === 'superadmin' || user.permissions?.some(p => p.startsWith('admin.'))) {
  return res.redirect('/admin');
}
```

---

### Ergebnis

* `/dashboard` bleibt fachlich sauber
* Kein „leeres Dashboard“-Zustand mehr
* Klare Zuständigkeiten

---

# 🧠 PHASE 4 – Header / Navigation UX sauber trennen

## Datei

```
views/partials/header.ejs
```

## Aufgabe

Je nach Benutzer **anderer Einstiegspunkt**

---

### 🔁 Navigation logisch aufbauen

```ejs
<% if (user) { %>

  <% if (user.permissions?.some(p => p.startsWith('admin.'))) { %>
    <!-- 🛠️ Admin -->
    <a href="/admin" class="nav-link">
      <i class="fas fa-cogs"></i> Admin-Zentrale
    </a>
  <% } else { %>
    <!-- 👤 Fachuser -->
    <a href="/dashboard" class="nav-link">
      <i class="fas fa-home"></i> Dashboard
    </a>
  <% } %>

<% } %>
```

---

### Ergebnis

* Kein UI-Leak
* Kein falscher Einstieg
* Intuitiv für Kunden

---

# 🏗️ PHASE 5 – Admin-Zentrale offiziell als Dashboard behandeln

## Dateien

```
src/modules/admin/panel/controllers/admin-panel.controller.js
src/modules/admin/panel/views/admin-panel.ejs
```

## Aufgaben

### 1️⃣ Semantik klären

* Admin-Panel = **Admin-Dashboard**
* Umbenennung im UI (nicht zwingend im Code)

#### z. B. im View:

```ejs
<h2 class="section-title">🔧 Admin-Zentrale</h2>
<p class="info-text">
  Systemverwaltung, Benutzer, Rollen und Berechtigungen
</p>
```

---

### 2️⃣ Rück-Link anpassen

#### ❌ ALT

```ejs
<a href="/dashboard" class="btn btn-secondary">Zurück</a>
```

#### ✅ NEU

```ejs
<a href="/admin" class="btn btn-secondary">Admin-Start</a>
```

---

# 🛡️ PHASE 6 – Routen sauber absichern (Review)

## Datei

```
src/modules/admin/routes/admin.routes.js
```

## Checkliste

* ✅ `isTenantAuthenticated`
* ✅ `requirePermission('admin.panel.view')`
* ❌ kein Zugriff ohne Admin-Recht
* ❌ kein Zugriff für Fachuser

➡️ **Hier nichts ändern**, nur bestätigen:
Dein Code ist **bereits korrekt**.

---

# 🧪 PHASE 7 – Testszenarien (Pflicht vor Prod)

## Szenario A – Superadmin

* Login
* Redirect → `/admin`
* `/dashboard` → Redirect `/admin`
* Admin-Funktionen verfügbar

## Szenario B – Fachuser

* Login
* Redirect → `/dashboard`
* `/admin` → 403 / Unauthorized

## Szenario C – Mixed User (Admin + Fachrolle)

* Login → `/admin`
* Optionaler Link „Zum Fachbereich“
* Fach-Dashboard nur sichtbar, wenn `module.*` vorhanden

---

# 📦 PHASE 8 – OPTIONAL (empfohlen für B2B)

## Eigener Menüpunkt „Fachbereich betreten“

Nur wenn Admin **zusätzlich Fachrolle** hat.

```ejs
<% if (user.permissions?.includes('module.dashboard')) { %>
  <a href="/dashboard" class="nav-link secondary">
    👤 Fachbereich
  </a>
<% } %>
```

---

# 🏁 ABSCHLUSS – WAS DU DAMIT ERREICHST

✅ Klare Verantwortlichkeiten
✅ Kein Permission-Missbrauch
✅ Saubere UX für Kunden
✅ Audit- & ISO-fähig
✅ Skalierbar für viele Mandanten
✅ Kein späteres Refactoring nötig

---

## 🔜 Nächste mögliche Schritte (du entscheidest)

1️⃣ Admin-Dashboard in Widgets aufteilen
2️⃣ Admin-Aktivitäten (KPIs, letzte Änderungen)
3️⃣ Onboarding → automatische `tenant_admin` Vergabe
4️⃣ Rollen-/Permission-Matrix als Doku
5️⃣ Feature-Flags für Module

Sag mir **welche Phase wir jetzt konkret umsetzen**, dann gehen wir **direkt dort in den Code**.
