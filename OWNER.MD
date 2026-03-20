Perfekt ✅ — das ist genau die richtige Entscheidung.
Wir bauen das **sauber, sicher und modular**, Schritt für Schritt — keine Loops mehr, keine doppelten Sessions, klare Verantwortlichkeiten.

---

# 🧭 Gesamtidee

Wir führen **eine saubere Trennung in drei Zonen** ein:

| Zone                  | Zweck                                      | Cookie         | DB        | App                  |
| --------------------- | ------------------------------------------ | -------------- | --------- | -------------------- |
| 🟣 **Identity-App**   | Zentrale Authentifizierung (Login, Logout) | `identity.sid` | Meta-DB   | `/identity`          |
| 🔵 **Owner/Core-App** | Verwaltung, Tenants, Audits                | `owner.sid`    | Meta-DB   | `/core`              |
| 🟢 **Tenant-App**     | Operative Umgebung der Kunden              | `tenant.sid`   | Tenant-DB | `<tenant>.localhost` |

Jede Zone ist **eigenständig**, nutzt aber einheitliche Utilities und Middleware-Struktur.
Kommunikation erfolgt **über Redirects und Cookies**, **nicht** über gemeinsame Sessions.

---

# 🚧 Umbauphasen

Wir machen es **in 5 Phasen**, jede Phase endet mit „Build + Test“.

---

## 🧩 Phase 1 — Identity App isolieren

### 🎯 Ziel

Identity (Login, Logout) wird eine **eigene Mini-App**.
Core und Tenant greifen nur über Redirects darauf zu, teilen keine Middleware.

### 📂 Betroffene Dateien

```
/src/identity/
├── index.js                ← NEU
├── routes/identity.routes.js
├── controllers/identity.controller.js
├── views/login.ejs
└── ...
```

### 🔧 Aufgaben

1. **Neue App-Datei:** `/app-identity/index.js`
2. **Eigenes Session-System:**

   ```js
   // app-identity/index.js
   app.use(session({
     name: 'identity.sid',
     secret: process.env.SESSION_SECRET,
     resave: false,
     saveUninitialized: false,
     cookie: {
       domain: '.localhost',
       secure: true,
       sameSite: 'lax'
     }
   }));
   ```
3. **Routing isolieren:**

   * `/auth/login`
   * `/auth/logout`
   * `/auth/register` (optional)
4. **Nur Identity-spezifische Middleware:**

   * `applyCommon`, `applyCsrf`, `flashMiddleware`
5. **Kein sharedSession.**

### ✅ Test nach Phase 1

* `https://identity.localhost/auth/login` zeigt Login-Formular.
* Login/Logout funktioniert unabhängig von Core oder Tenant.

---

## 🧩 Phase 2 — Core-App (Owner) isolieren

### 🎯 Ziel

Core (Owner-Bereich) hat eigene Session (`owner.sid`)
und **nutzt NICHT** `sharedSession` oder `identity.sid`.

### 📂 Betroffene Dateien

```
/app-core/index.js
/src/core/admin/**
/src/tenant/middleware/auth.middleware.js
/src/core/admin/auth/controllers/core-auth.controller.js
/src/core/admin/views/**
```

### 🔧 Aufgaben

1. **Session in app-core ändern:**

   ```js
   app.use(session({
     name: 'owner.sid',
     secret: process.env.SESSION_SECRET,
     resave: false,
     saveUninitialized: false,
     cookie: { domain: '.localhost', secure: true, sameSite: 'lax' }
   }));
   ```

2. **Core-Login läuft NICHT mehr über `/auth`**, sondern über `/core/login`.

3. **Middleware anpassen:**

   * `isCoreAuthenticated` prüft nur `req.session.ownerUser`
   * kein Redirect auf `/auth/login`
   * stattdessen `res.redirect('/core/login')`

4. **Core-Auth-Controller vereinfachen:**

   * Kein Bezug mehr zu Identity
   * Nur: Render Login + handle POST
   * Session: `req.session.ownerUser = {...}`

5. **Views:** `/src/core/admin/views/login.ejs`

### ✅ Test nach Phase 2

* `https://core.localhost/core/login` funktioniert eigenständig.
* Nach Login landet man auf `/core/admin`.
* Kein Redirect zu `/auth/login` mehr.

---

## 🧩 Phase 3 — Tenant-App isolieren

### 🎯 Ziel

Tenant arbeitet nur mit eigener Session (`tenant.sid`)
und seinem eigenen DB-Kontext. Kein Zugriff auf Core oder Identity-Cookies.

### 📂 Betroffene Dateien

```
/app-tenant/index.js
/src/modules/auth/**
/src/tenant/middleware/auth.middleware.js
/src/core/tenant/**
```

### 🔧 Aufgaben

1. **Session in app-tenant ändern:**

   ```js
   app.use(session({
     name: 'tenant.sid',
     secret: process.env.SESSION_SECRET,
     resave: false,
     saveUninitialized: false,
     cookie: { domain: '.localhost', secure: true, sameSite: 'lax' }
   }));
   ```

2. **Auth-Routen umbenennen:**

   * `/tenant/login`
   * `/tenant/logout`
   * `/tenant/register`

3. **Middleware:** `isTenantAuthenticated` prüft nur `req.session.tenantUser`.
   Kein `sharedSession`.

4. **Tenant-Auth-Controller:**

   * Nur Tenant-spezifische Authentifizierung.
   * Kein Bezug zu `identity.controller`.

5. **Redirect-Flow:**

   * Nach Login → `/dashboard`
   * Nach Logout → `/tenant/login`

### ✅ Test nach Phase 3

* `https://demo.localhost/tenant/login` funktioniert.
* Nach Login → `/dashboard`.
* Kein Zugriff mehr auf Core oder Identity.

---

## 🧩 Phase 4 — Einheitliche Identity-Kommunikation

### 🎯 Ziel

Identity wird als „Gateway“ verwendet.
Core & Tenant redirecten dorthin, wenn kein Login.

### 📂 Betroffene Dateien

```
/app-core/index.js
/app-tenant/index.js
/src/shared/utils/url.utils.js  ← NEU
```

### 🔧 Aufgaben

1. **Utility:** `buildIdentityUrl(appType)`

   ```js
   // src/shared/utils/url.utils.js
   exports.buildIdentityUrl = (app) =>
     app === 'core'
       ? 'https://identity.localhost/auth/login?from=core'
       : 'https://identity.localhost/auth/login?from=tenant';
   ```

2. **Middleware-Redirects ändern:**

   * Core → `res.redirect(buildIdentityUrl('core'))`
   * Tenant → `res.redirect(buildIdentityUrl('tenant'))`

3. **Identity nach erfolgreichem Login:**

   * `from=core` → `res.redirect('https://core.localhost/core/admin')`
   * `from=tenant` → `res.redirect('https://demo.localhost/dashboard')`

### ✅ Test nach Phase 4

* Wenn du bei Tenant oder Core nicht eingeloggt bist → Redirect auf Identity.
* Login dort → automatisch zurück zur richtigen App.
* Kein Loop mehr, weil jede App eigenständig ihre Session setzt.

---

## 🧩 Phase 5 — Logout & Cross-Cookie-Hygiene

### 🎯 Ziel

Logout löscht nur die eigene Session, aber optional auch Identity-Cookie.

### 📂 Betroffene Dateien

```
/src/core/admin/auth/controllers/core-auth.controller.js
/src/modules/auth/controllers/auth.controller.js
/app-identity/index.js
```

### 🔧 Aufgaben

1. **Logout überall einheitlich:**

   ```js
   res.clearCookie('identity.sid', { domain: '.localhost', path: '/' });
   res.clearCookie('owner.sid', { domain: '.localhost', path: '/' });
   res.clearCookie('tenant.sid', { domain: '.localhost', path: '/' });
   req.session.destroy(() => res.redirect('/login'));
   ```

2. **Identity-Logout kann optional alle löschen:**

   ```js
   app.get('/auth/logout', (req, res) => {
     ['identity.sid', 'owner.sid', 'tenant.sid'].forEach(c =>
       res.clearCookie(c, { domain: '.localhost', path: '/' })
     );
     req.session.destroy(() => res.redirect('/auth/login'));
   });
   ```

3. **Keine sharedSession mehr.**

### ✅ Test nach Phase 5

* Logout in Core löscht nur Core-Session.
* Logout in Identity löscht alle (Sicherheits-Reset).
* Kein App beeinflusst die andere.

---

# 🧱 Ergebnis

| Zone     | Cookie         | DB     | Login-URL       | Login-Prüfung           |
| -------- | -------------- | ------ | --------------- | ----------------------- |
| Identity | `identity.sid` | Meta   | `/auth/login`   | –                       |
| Core     | `owner.sid`    | Meta   | `/core/login`   | `isOwnerAuthenticated`  |
| Tenant   | `tenant.sid`   | Tenant | `/tenant/login` | `isTenantAuthenticated` |

✅ Kein sharedSession
✅ Kein redirect loop
✅ 100% saubere Trennung
✅ Jeder Bereich unabhängig deploybar

---

Möchtest du, dass ich **Phase 1 (Identity-App isolieren)** jetzt detailliert ausschreibe — mit exakten Codeänderungen, Dateipfaden und Copy-Paste-Blöcken, die du sofort umsetzen kannst?
