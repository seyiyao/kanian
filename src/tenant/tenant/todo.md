Du hast das Problem schon fast selbst gezeigt: **Core-Login speichert in `req.session.user`**, die Core-Guards prüfen aber **auf `req.session.coreUser`** *und* auf eine andere **Rollenbezeichnung** (`owner` vs. `superadmin`). Dazu nutzt du **nur ein Session-Cookie** für alles. Ergebnis: der Core-User wird wie ein normaler Tenant-User behandelt und kommt bis `/dashboard`.

Hier ist die kurze, saubere Reparatur in 5 gezielten Patches ⬇️

---

# 1) Core-Login speichert in `coreUser` (nicht `user`)

**Datei:** `src/core/admin/auth/controllers/core-auth.controller.js`

Ändere **showLoginForm** + **login** + **logout**:

```diff
exports.showLoginForm = (req, res) => {
-  if (req.session?.user?.role === 'owner') {
+  if (req.session?.coreUser) {
     return res.redirect('/core-admin');
  }
  ...
};

exports.login = async (req, res) => {
  ...
-  // ✅ Session speichern (ohne tenant_id!)
-  req.session.user = {
+  // ✅ Core-Session (keine tenant_id!)
+  req.session.coreUser = {
     id: user.id,
     email: user.email,
     name: user.name,
-    role: user.role, // sollte 'owner' sein
-    permissions: ['owner.panel.view'] // Nur Core-Rechte
+    role: user.role, // in deiner DB: 'superadmin'
+    permissions: ['core.panel.view','audit.view','admin.setup']
  };
  return req.session.save(() => res.redirect('/core-admin'));
};

exports.logout = async (req, res) => {
  ...
-  res.clearCookie('connect.sid', { path: '/' });
+  // wenn du gleich zwei Cookies nutzt (siehe Schritt 3), dieses hier:
+  res.clearCookie('core.sid', { path: '/core-admin' });
+  // falls du vorerst bei einem Cookie bleibst:
+  // res.clearCookie('connect.sid', { path: '/' });
  ...
};
```

---

# 2) Guards richtig prüfen: **Core** nutzt `coreUser`, **Tenant** blockt `coreUser`

**Datei:** `src/core/middleware/auth.middleware.js`

```diff
function isTenantAuthenticated(req, res, next) {
  if (publicPaths.has(req.path)) return next();

- // 🚫 Core-Admins dürfen NICHT in Tenant-Routen
- if (req.session?.user?.role === 'superadmin' && !req.session?.user?.tenant_id) {
+ // 🚫 Core-Admins (coreUser) dürfen NICHT in Tenant-Routen
+ if (req.session?.coreUser) {
    console.warn('[BLOCK] Core-Admin versucht Tenant-Zugriff:', req.originalUrl);
    return res.redirect('/core-admin');
  }

  if (req.session?.user?.id && req.session?.user?.tenant_id) {
    return next();
  }
  ...
}

function isCoreAuthenticated(req, res, next) {
  if (publicPaths.has(req.path)) return next();

  // 🚫 Tenant-User dürfen NICHT ins Core-Panel
- if (req.session?.user?.tenant_id) {
+ if (req.session?.user?.tenant_id) {
    console.warn('[BLOCK] Tenant-User versucht Core-Zugriff:', req.originalUrl);
    return res.redirect('/dashboard');
  }

- if (req.session?.user?.id && req.session?.user?.role === 'owner') {
+ const cu = req.session?.coreUser;
+ if (cu && ['owner','superadmin'].includes(cu.role)) {
    return next();
  }

  console.warn('[Auth] Core-Admin nicht eingeloggt:', req.originalUrl);
  return res.redirect('/core-login');
}
```

---

# 3) **Zwei** getrennte Session-Cookies (Härtung)

**Datei:** `src/core/session/dynamicSession.middleware.js`

```diff
-const sessionMiddleware = session({
+const coreSession = session({
+  name: 'core.sid',
+  store: new pgSession({ pool: metaPool, tableName: 'sessions' }),
+  secret: process.env.CORE_SESSION_SECRET || process.env.SESSION_SECRET,
+  resave: false,
+  saveUninitialized: false,
+  cookie: {
+    path: '/core-admin',
+    maxAge: 2 * 60 * 60 * 1000,
+    httpOnly: true,
+    sameSite: 'lax',
+    secure: process.env.NODE_ENV === 'production'
+  }
+});
+
+const appSession = session({
+  name: 'app.sid',
   store: new pgSession({
     pool: metaPool,
     tableName: 'sessions',
     pruneSessionInterval: 60 * 60
   }),
   secret: process.env.SESSION_SECRET,
   resave: false,
   saveUninitialized: false,
   cookie: {
     maxAge: 30 * 60 * 1000,
     httpOnly: true,
     sameSite: 'strict',
     secure: process.env.NODE_ENV === 'production'
   }
 });
 
 module.exports = function dynamicSessionMiddleware(req, res, next) {
-  try { sessionMiddleware(req, res, next); } catch (err) { ... }
+  try {
+    const url = req.originalUrl || '';
+    if (url.startsWith('/core-admin') || url.startsWith('/core-login')) {
+      return coreSession(req, res, next);
+    }
+    return appSession(req, res, next);
+  } catch (err) {
+    console.error('❌ Fehler im Session-Middleware:', err.message);
+    next();
+  }
};
```

> Vorteil: **echte Trennung** auf Cookie-Ebene (`core.sid` vs. `app.sid`). Keine Cross-Logout-Effekte, keine Verwechslung.

---

# 4) Core-Middleware und Views auf `coreUser` umstellen

**Datei:** `src/core/middleware/core-authz.middleware.js`

```diff
function coreAuthz(requiredRole = 'owner') {
  return (req, res, next) => {
-   const user = req.session?.coreUser;
-   if (!user || user.role !== requiredRole) {
+   const user = req.session?.coreUser;
+   if (!user || !['owner','superadmin'].includes(user.role)) {
      console.warn(`🚫 Zugriff verweigert: Rolle "${requiredRole}" erforderlich`);
      return res.status(403).json({ error: 'Access denied' });
    }
    next();
  };
}
```

**Datei:** `src/core/middleware/core-permission.middleware.js`

```diff
function requireCorePermission(permission) {
  return (req, res, next) => {
-   const user = req.session?.user;
+   const user = req.session?.coreUser;
    if (!user || !user.permissions?.includes(permission)) {
      ...
    }
    next();
  };
}
```

**Tipp (Views):** In deinem `defaultViewLocals` (oder vor den Core-Routen) setz:

```js
res.locals.coreUser = req.session?.coreUser || null;
// Für Core-Layouts:
if (req.path.startsWith('/core-admin') || req.path.startsWith('/core-login')) {
  res.locals.user = res.locals.coreUser; // damit core-header 'user' hat
}
```

(Alternativ in `core-layout.ejs` explizit `coreUser` an `core-header` übergeben.)

---

# 5) **Rollenstring vereinheitlichen**

In der Core-DB ist der Datensatz `role = 'superadmin'`. Deine Guard-Checks erwarten teils `'owner'`. Entscheide dich für **eine** Bezeichnung.
Schnelllösung (ohne Migration): Lasse beide gelten, siehe Patches (`['owner','superadmin']`).

---

## Warum die Symptome genau so auftreten

* Core-Login schreibt in `req.session.user` → **Tenant-Middleware** hält dich für einen Tenant-User (oder blockiert falsch)
* Dein **isCoreAuthenticated** sucht `role === 'owner'` → mit `superadmin` kommst du **nicht** rein
* Ein **einziges Session-Cookie** macht die Trennung unscharf (Cross-Use der Session)
* Views/Locals greifen auf `user`, nicht `coreUser` → Header/Buttons verhalten sich wie für Tenants

---

## Kurzer Funktionstest (manuell)

1. **Core-Login:** `https://localhost:3000/core-login` → einloggen → landet auf `/core-admin`
2. **Verbietet Tenant-Route:** Aufruf `https://localhost:3000/dashboard` → **Redirect nach `/core-admin`**
3. **Tenant-Login:** normaler User einloggen → `https://localhost:3000/core-admin` → **Redirect nach `/dashboard`**
4. **Cookies prüfen:** Browser-Devtools → du siehst **zwei Cookies**: `core.sid` (nur für `/core-admin`-Pfad) und `app.sid` (Rest)

---

## Extra-Härtung (optional, aber sinnvoll)

* In `detectTenant.middleware`: **früh zurückkehren** für Core-Pfade, damit kein versehentlicher Tenant-Context gesetzt wird:

  ```js
  if (req.path.startsWith('/core-admin') || req.path.startsWith('/core-login')) return next();
  ```
* CSRF/Helmet sind schon drin – 👍
* In `logout`-Routen jeweils **nur das eigene Cookie** löschen (Core vs. App)

---

Wenn du diese 5 Patches setzt, ist die Trennung **wirklich dicht**:

* **eigene Session** → keine Cross-Effekte
* **eigene Session-Property** → `coreUser` vs. `user`
* **einheitliche Rollenprüfung** → `owner` *oder* `superadmin`
* **Guards** blocken konsequent beide Richtungen

Wenn du willst, schreibe ich dir die kleinen `git diff`-Snippets direkt für jede Datei, damit du sie 1:1 übernehmen kannst.
