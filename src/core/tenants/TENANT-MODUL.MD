Sehr gut — du willst es **richtig Enterprise-ready** machen 💪
Ich zeige dir jetzt einen **vollständigen, professionellen Umsetzungsplan in Phasen**,
inkl. *aller betroffenen Dateien & Pfade* in deiner Kanian-V5-Struktur.

---

# 🧩 PHASE 1 — Datenbankgrundlage (Mandanten-Modulmatrix)

### 🎯 Ziel

Jeder Tenant speichert, welche Module aktiv sind – unabhängig von Berechtigungen.

### 🗃 Betroffene Pfade & Dateien

| Datei                                                                           | Zweck                                        |
| ------------------------------------------------------------------------------- | -------------------------------------------- |
| `C:\Users\YaoSeyi\Desktop\Kanian_V5\migrations\2025XXXX_add_tenant_modules.sql` | Migration für neue Tabelle                   |
| `C:\Users\YaoSeyi\Desktop\Kanian_V5\src\core\models\tenantModules.model.js`     | Zugriff auf tenant_modules                   |
| `C:\Users\YaoSeyi\Desktop\Kanian_V5\src\core\services\module.service.js`        | Geschäftslogik für Aktivierung/Deaktivierung |
| `C:\Users\YaoSeyi\Desktop\Kanian_V5\src\core\modules\module-registry.js`        | Zentrale Liste aller möglichen Module        |

### 📄 Beispiel: Migration

```sql
CREATE TABLE tenant_modules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  module_key TEXT NOT NULL,
  active BOOLEAN DEFAULT TRUE,
  activated_at TIMESTAMP DEFAULT NOW(),
  deactivated_at TIMESTAMP,
  updated_by UUID REFERENCES users(id),
  CONSTRAINT tenant_modules_unique UNIQUE (tenant_id, module_key)
);
```

---

# 🧠 PHASE 2 — Core-Registry & Service-Layer

### 🎯 Ziel

Globale Registry für alle Module + Service-Methoden für Aktivierung, Deaktivierung und Abfrage.

### 🗂️ Betroffene Pfade & neue Dateien

| Datei                                    | Beschreibung                             |
| ---------------------------------------- | ---------------------------------------- |
| `src/core/modules/module-registry.js`    | Definiert alle Kanian-Module zentral     |
| `src/tenant/services/module.service.js`    | API-ähnlicher Zugriff auf tenant_modules |
| `src/tenant/models/tenantModules.model.js` | Low-Level DB-Layer für Module            |

### 📄 `module-registry.js`

```js
module.exports = {
  qmh: { key: 'module.qmh', title: 'QM-Handbuch', path: '/qmh', icon: '📘' },
  training: { key: 'module.schulungen', title: 'Schulungen', path: '/training', icon: '🎓' },
  tickets: { key: 'module.tickets', title: 'Ticketsystem', path: '/tickets', icon: '🎫' },
  facility: { key: 'module.hauswirtschaft', title: 'Facility', path: '/facility', icon: '🧹' },
  material: { key: 'module.material', title: 'Material', path: '/material', icon: '📦' },
  begehungen: { key: 'module.begehungen', title: 'Begehungen', path: '/inspections', icon: '🧪' },
  quality: { key: 'module.quality', title: 'Fehler-/Beschwerde', path: '/cases', icon: '📊' },
  analytics: { key: 'module.analytics', title: 'Analytics & BI', path: '/analytics', icon: '📈' },
};
```

---

# ⚙️ PHASE 3 — Middleware & Zugriffsschutz

### 🎯 Ziel

Zugriff auf deaktivierte Module unterbinden.

### 🗂️ Betroffene Pfade & Dateien

| Datei                                        | Zweck                                 |
| -------------------------------------------- | ------------------------------------- |
| `src/middleware/module-access.middleware.js` | Middleware zur Prüfung aktiver Module |
| `src/modules/*/routes/*.js`                  | Modulrouten um Middleware erweitern   |

### 📄 `module-access.middleware.js`

```js
const ModuleService = require('../tenant/services/module.service');

module.exports = (moduleKey) => async (req, res, next) => {
  const tenantId = req.session.tenantUser?.tenant_id;
  const client = await req.pgClient();
  const modules = await ModuleService.getActiveModules(client, tenantId);
  const activeKeys = modules.map(m => m.key);

  if (!activeKeys.includes(moduleKey)) {
    return res.status(403).render('error', {
      layout: 'layout',
      title: 'Modul deaktiviert',
      errorCode: 403,
      errorTitle: 'Modul nicht verfügbar',
      errorMessage: `Das Modul "${moduleKey}" ist für diesen Mandanten nicht aktiviert.`,
    });
  }

  next();
};
```

### 📄 Beispiel-Einbindung in Modul-Route

```js
const requireModule = require('../../../middleware/module-access.middleware');
router.use('/material', requireModule('module.material'));
```

---

# 🧭 PHASE 4 — Dashboard-Integration

### 🎯 Ziel

Nur aktivierte & berechtigte Module auf Dashboard anzeigen.

### 🗂️ Betroffene Dateien

| Datei                                       | Zweck                  |
| ------------------------------------------- | ---------------------- |
| `app-tenant/index.js`                       | Dashboard-Render-Logik |
| `src/modules/dashboard/views/dashboard.ejs` | Anzeige der Module     |

### 📄 Anpassung `app-tenant/index.js`

```js
const ModuleService = require('../src/tenant/services/module.service');

app.get('/dashboard', isTenantAuthenticated, async (req, res) => {
  const user = req.session.tenantUser;
  const client = await pool.connect();
  try {
    const activeModules = await ModuleService.getActiveModules(client, user.tenant_id);
    const visibleModules = activeModules.filter(
      m => user.permissions.includes(m.key) || user.permissions.includes('ALL')
    );

    res.render('dashboard', {
      layout: 'layout',
      title: 'Dashboard – Kanian',
      user,
      greeting: 'Willkommen',
      modules: visibleModules,
      csrfToken: req.csrfToken?.() || ''
    });
  } finally {
    client.release();
  }
});
```

---

# 🧑‍💼 PHASE 5 — Admin-UI für Mandanten

### 🎯 Ziel

Mandanten-Admin kann Module aktivieren/deaktivieren.

### 🗂️ Betroffene Dateien

| Datei                                                     | Zweck                          |
| --------------------------------------------------------- | ------------------------------ |
| `src/modules/admin/controllers/moduleAdmin.controller.js` | Steuerung der Modulaktivierung |
| `src/modules/admin/routes/moduleAdmin.routes.js`          | Routing für `/admin/modules`   |
| `src/modules/admin/views/admin-modules.ejs`               | EJS-View zur Konfiguration     |

### 📄 `moduleAdmin.controller.js`

```js
const ModuleService = require('../..@tenant/services/module.service');
const moduleRegistry = require('../..@tenant/modules/module-registry');

exports.showModules = async (req, res) => {
  const client = await req.pgClient();
  const tenantId = req.session.tenantUser.tenant_id;
  const activeModules = await ModuleService.getActiveModules(client, tenantId);
  const activeKeys = activeModules.map(m => m.key);

  res.render('admin-modules', {
    layout: 'layout',
    title: 'Module verwalten',
    allModules: Object.values(moduleRegistry),
    activeKeys
  });
};

exports.toggleModule = async (req, res) => {
  const { key } = req.body;
  const client = await req.pgClient();
  const tenantId = req.session.tenantUser.tenant_id;
  const current = await ModuleService.getActiveModules(client, tenantId);
  const activeKeys = current.map(m => m.key);
  const updated = activeKeys.includes(key)
    ? activeKeys.filter(k => k !== key)
    : [...activeKeys, key];

  await ModuleService.setModulesForTenant(client, tenantId, updated, req.tenantUser.id);
  res.redirect('/admin/modules');
};
```

---

# 🧩 PHASE 6 — Auditing & Sicherheit

### 🎯 Ziel

Jede Modulaktivierung wird protokolliert.

### 🗂️ Betroffene Dateien

| Datei                            | Zweck                                                       |
| -------------------------------- | ----------------------------------------------------------- |
| `src/core/logger/event-types.js` | neuen EventType `MODULE_CHANGE` hinzufügen                  |
| `src/utils/audit/audit.helper.js`      | Audit-Call aus `ModuleService.setModulesForTenant` auslösen |

### 📄 Ergänzung in `event-types.js`

```js
MODULE_CHANGE: 'MODULE_CHANGE',
```

### 📄 Beispiel in `module.service.js`

```js
const { audit } = require('../../utils/audit/audit.helper');
await audit(
  updatedBy,
  tenantId,
  null,
  'MODULE_CHANGE',
  `Module set updated: ${moduleKeys.join(', ')}`,
  { event_type: EventType.MODULE_CHANGE },
  '/admin/modules'
);
```

---

# 🧾 PHASE 7 — Dokumentation & Deployment

| Datei                    | Zweck                                 |
| ------------------------ | ------------------------------------- |
| `README_Module\alle.md`  | Modulbeschreibung inkl. Lizenzmodelle |
| `README_Module\admin.md` | Admin-Anleitung für Modulverwaltung   |
| `migrations/README.md`   | SQL-Änderungen dokumentieren          |

### 🧠 Bonus

* Caching der Modulmatrix pro Tenant (z. B. in Redis)
* Feature-Flags über ENV für Alpha-Module
* API-Endpoints `/api/modules` zur externen Abfrage

---

# ✅ Zusammenfassung: Projektweite Änderungen

| Bereich                    | Neue / geänderte Dateien                                                                                                                                 |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **DB / Migration**         | `migrations/2025XXXX_add_tenant_modules.sql`                                                                                                             |
| **Core Models & Services** | `src/tenant/models/tenantModules.model.js`, `src/core/modules/module-registry.js`, `src/tenant/services/module.service.js`                                   |
| **Middleware**             | `src/middleware/module-access.middleware.js`                                                                                                             |
| **Tenant App**             | `app-tenant/index.js` (Dashboard-Filter)                                                                                                                 |
| **Admin UI**               | `src/modules/admin/controllers/moduleAdmin.controller.js`, `src/modules/admin/routes/moduleAdmin.routes.js`, `src/modules/admin/views/admin-modules.ejs` |
| **Auditing**               | `src/core/logger/event-types.js`, `src/utils/audit/audit.helper.js`                                                                                            |
| **Docs**                   | `README_Module/*`, `migrations/README.md`                                                                                                                |

---

Möchtest du, dass ich dir **Phase 1–3 als echten Code-Drop** (Migration + Registry + Service + Middleware)
in vollständigen Dateien schreibe, damit du sie direkt in dein Projekt legen kannst?
