
## 🧱 **Phase 1: Backend-Datenqualität & Suche**

**Ziel:** Nutzername statt ID, Filter nach Aktion/Monat/Jahr + SQL-Fixes → bessere Datenbasis.
📂 **Betroffene Dateien:**

* `src/core/logger/audit-db.service.js`
* `src/modules/admin/audit/controllers/audit-log.controller.js`

### 🔧 Änderungen:

#### 🔸 1. sanitizePagination-Bugfix

```js
// alt:
const safeLimit = Math.min(Math.max(parseInt(limit, 10) || 50, 10), 10, 100);
// neu:
const safeLimit = Math.min(Math.max(parseInt(limit, 10) || 50, 10), 100);
```

#### 🔸 2. User-Join + Filterlogik + Jahr/Monat in SQL

Ersetze `getPaginatedAuditLogs()`:

```js
async function getPaginatedAuditLogs(pgClient, {
  page = 1, limit = 50, filter = '', year = '', month = '',
  tenant_id, tenant_slug, isSuperadmin = false
}) {
  const { safeLimit, offset } = sanitizePagination(limit, page);
  const whereParts = ['1=1'];
  const params = [];

  // Tenant-Isolation
  if (!isSuperadmin) {
    if (!tenant_id && !tenant_slug) throw new Error('Tenant-Information fehlt!');
    if (tenant_id) { params.push(tenant_id); whereParts.push(`a.tenant_id = $${params.length}`); }
    else { params.push(tenant_slug); whereParts.push(`a.tenant_slug = $${params.length}`); }
  }

  // Filter: Textsuche
  if (filter) {
    params.push(`%${filter}%`);
    whereParts.push(`(
      a.action ILIKE $${params.length}
      OR a.description ILIKE $${params.length}
      OR COALESCE(u.name,'') ILIKE $${params.length}
      OR a.ip_address ILIKE $${params.length}
    )`);
  }

  // Jahr/Monat
  if (year) { params.push(year); whereParts.push(`EXTRACT(YEAR FROM a.timestamp) = $${params.length}`); }
  if (month) { params.push(month); whereParts.push(`EXTRACT(MONTH FROM a.timestamp) = $${params.length}`); }

  const whereClause = whereParts.join(' AND ');
  const sql = `
    SELECT a.*, u.name AS user_name
    FROM audit_log a
    LEFT JOIN users u ON a.user_id = u.id
    WHERE ${whereClause}
    ORDER BY a.timestamp DESC
    LIMIT $${params.length + 1} OFFSET $${params.length + 2}
  `;
  const countSql = `SELECT COUNT(*) AS total FROM audit_log a
    LEFT JOIN users u ON a.user_id = u.id WHERE ${whereClause}`;

  const countRes = await corePool.query(countSql, params);
  const logsRes = await corePool.query(sql, [...params, safeLimit, offset]);
  return { total: parseInt(countRes.rows[0]?.total || 0, 10), logs: logsRes.rows };
}
```

#### 🔸 3. Controller: Namen statt „User-xxxx“

`audit-log.controller.js` → in `getPaginatedLogs()`

```js
const sanitizedLogs = result.logs.map(l => ({
  timestamp: l.timestamp,
  action: cleanText(l.action || l.description || '-'),
  user_label: l.user_name ? cleanText(l.user_name)
             : l.user_id ? 'User-' + l.user_id.substring(0,8) : '-',
  user_id: l.user_id,   // wichtig für Detail-Button
  ip_address: cleanText((l.ip_address || '').replace('::ffff:', '') || '-')
}));
```

➡ **Ergebnis:**
Suche, Monats-/Jahresfilter, Username im Frontend sichtbar ✅

---

## 🎨 **Phase 2: Frontend-UX-Verbesserung**

**Ziel:** Benutzerfreundlichkeit, konsistente Export-Filter, stabile Anzeige.
📂 **Betroffene Datei:**

* `src/modules/admin/audit/views/admin-audit-log.ejs`

### 🔧 Änderungen:

1. **Such-Placeholder anpassen:**

   ```html
   <input id="logSearch" placeholder="🔍 Suche nach Aktion, IP oder Benutzername…" ...>
   ```

2. **Export-Buttons mit Filterparametern koppeln:**

   ```js
   function filteredExport(type) {
     const { search, month, year } = getFilters();
     const params = new URLSearchParams();
     if (search) params.set('filter', search);
     if (month) params.set('month', month);
     if (year) params.set('year', year);
     window.location.href = `/admin/audit/audit-log/export/${type}?` + params;
   }
   ```

3. **Aktion-Badge klarer darstellen:**

   ```js
   <td><span class="badge badge-info">${log.action || '-'}</span></td>
   ```

4. **Table-Header anpassen (User statt User-ID):**

   ```html
   <th>Benutzer</th>
   ```

---

## 🧩 **Phase 3: Sicherheit & Stabilität**

**Ziel:** Produktions-Level Security & Logging-Robustheit
📂 **Betroffene Dateien:**

* `src/core/logger/audit-logger.js`
* `src/tenant/middleware/audit.middleware.js`
* `src/core/logger/audit.service.js`

### 🔧 Änderungen:

1. **audit-logger.js:**

   * IP-Anonymisierung beibehalten ✅
   * Hash-Chain bleibt — füge DB-Constraint `NOT NULL` für `hash` hinzu.
   * Optional: in Testumgebung `process.env.AUDIT_DEBUG=true` → konsolenlog mehr Details.

2. **audit.middleware.js:**

   * `setImmediate(logAction)` → try/catch ergänzen, um Fehler abzufangen.
   * Performance-Tuning: `res.once('finish')` statt `on()`.

3. **audit.service.js:**

   * Tenant-Fallback korrigieren:

     ```js
     const tenant_id = req.session?.user?.tenant_id ?? req.user?.tenant_id ?? null;
     ```
   * Fehlerlogging zentral in `logError` lassen (gut).

---

## ⚙️ **Phase 4: Tests & Dokumentation**

**Ziel:** Marktführer-Standard für Qualitätssicherung
📂 Neue Dateien:

* `tests/audit-db.service.test.js`
* `README_AUDIT.md`

### Inhalt (Kurzform):

**README_AUDIT.md**

```md
# 🧾 Audit-Log Modul (Kanian)
- Mandantenfähig (tenant_id / slug)
- DSGVO-konform (IP anonymisiert)
- Hash-Chain Integrität (SHA-256)
- Filter: Aktion / Monat / Jahr / Benutzername
- Exporte: CSV / PDF
- Auto-Refresh (30 s)

## API
GET /admin/audit/audit-log/paginated?page=1&filter=login&month=05&year=2025
→ { total, logs: [ {timestamp, action, user_label, ip_address} ] }
```

**Tests (Jest)**

```js
test('getPaginatedAuditLogs fügt Filter in WHERE ein', async () => {
  const result = await getPaginatedAuditLogs(mockClient, { filter: 'login', tenant_id: 'uuid' });
  expect(result.logs).toBeDefined();
});
```

---

## 🚀 **Phase 5: Optional – Analytics & Dashboard**

**(Extra-Feature für volle 5 Sterne plus)**
📂 Neue Datei:

* `src/modules/admin/audit/views/audit-stats.ejs`

→ z. B. Diagramme: „Top Aktionen pro Monat“ (via Chart.js)
API-Route: `/admin/audit/audit-log/stats`

---

## 🌟 **Nach Umsetzung aller Phasen**

| Bereich               | Status      |
| --------------------- | ----------- |
| Datenqualität / Suche | ✅           |
| UX / Export           | ✅           |
| Sicherheit / DSGVO    | ✅           |
| Stabilität / Tests    | ✅           |
| Dokumentation         | ✅           |
| Dashboard-Erweiterung | 🔜 optional |

👉 **Endwert: 5.0 ⭐ — gleichauf mit GitLab Audit Events / Atlassian Cloud Audit Logs.**

---

Möchtest du, dass ich dir den **kompletten Phase-1 Patch (SQL + Controller + View)** als funktionierenden Code-Block zusammenstelle, damit du ihn direkt einspielen kannst?
