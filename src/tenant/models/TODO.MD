Alles klar – das Problem ist **konzeptionell**, nicht nur ein Bug.
Du hast aktuell ein **Multi-Role-System mit Workarounds**, willst aber korrektes **B2B-SaaS RBAC**:

> **GENAU 1 Rolle pro User**
> **+ optionale Zusatz-Permissions (User-Permissions)**

Ich zeige dir **klar & konkret**:

1. **Was ist ALT (falsch für B2B SaaS)**
2. **Was ist NEU (sauber & skalierbar)**
3. **Was du WO ersetzen musst (Code + DB + Views)**
4. **Minimaler Migrationspfad (ohne alles zu sprengen)**

---

## 1️⃣ IST-ZUSTAND (ALT ❌)

### ❌ Fachlich falsch

* User kann **mehrere Rollen** haben (`user_roles`)
* Du verhinderst Admin+Fach **mit Logik**, nicht mit Struktur
* Views erlauben Multi-Select / Checkboxes
* Services & Controller rechnen mit Arrays (`roles[]`)
* `role-resolver.js` versucht Rollen zu „priorisieren“ → 🚨 Geruch

### ❌ Technisch gefährlich

* Sicherheitslogik verteilt:

  * Controller
  * Service
  * Model
* Keine **Single Source of Truth**
* 403-Fehler wie:

  > *„Nur Superadmins dürfen Rollen zuweisen“*
  > entstehen, weil **Rolle ≠ Permission ≠ Systemrolle**

---

## 2️⃣ SOLL-ZUSTAND (NEU ✅ – B2B-SaaS-Standard)

### ✅ Zielmodell

```txt
User
 ├── role_id        (GENAU EINE Rolle)
 ├── permissions[]  (optionale Zusatzrechte)
 └── system_role    (admin / superadmin – intern)
```

### Beispiel

> **Pflegedienstleitung**
>
> * Permission: `facility.deputy_lead`

✔️ sauber
✔️ auditierbar
✔️ kein Rollen-Missbrauch
✔️ SaaS-ready

---

## 3️⃣ DATENMODELL – ALT vs NEU

### ❌ ALT (entfernen)

```sql
user_roles (user_id, role_id)
```

### ✅ NEU (ersetzen)

```sql
ALTER TABLE users
ADD COLUMN role_id UUID REFERENCES roles(id);

-- Optional, aber sehr wichtig:
ALTER TABLE users
ADD CONSTRAINT one_role_per_user CHECK (role_id IS NOT NULL);
```

✔️ **KEINE** `user_roles` Tabelle mehr
✔️ Rollen sind **exklusiv**

---

## 4️⃣ CODE: WAS MUSS WO ERSETZT WERDEN

---

## 🔁 A) MODEL – User

### ❌ ALT

```js
User.assignRoles(...)
User.getRoles(...)
Role.assignToUser(...)
Role.clearRolesForUser(...)
```

### ✅ NEU (`user-admin.model.js`)

```js
User.setRole = async (pgClient, userId, roleId) => {
  await pgClient.query(
    `UPDATE users SET role_id = $1 WHERE id = $2`,
    [roleId, userId]
  );
};

User.getRole = async (pgClient, userId) => {
  const res = await pgClient.query(
    `SELECT r.*
     FROM users u
     JOIN roles r ON r.id = u.role_id
     WHERE u.id = $1`,
    [userId]
  );
  return res.rows[0];
};
```

🔥 **ALLE** `user_roles` Zugriffe entfernen.

---

## 🔁 B) CONTROLLER – User erstellen

### ❌ ALT

```js
const { roles = [] } = req.body;
await User.assignRoles(pgClient, userId, roles);
```

### ✅ NEU

```js
const { role_id } = req.body;

await User.setRole(req.pgClient, userId, role_id);
```

➡️ **Formular darf nur eine Rolle liefern**

---

## 🔁 C) CONTROLLER – Rolle ändern

### ❌ ALT

```js
Role.clearRolesForUser(...)
Role.assignRoleToUser(...)
```

### ✅ NEU

```js
await User.setRole(req.pgClient, user_id, new_role);
```

❌ Kein Mix
❌ Kein Array
❌ Keine Sonderlogik nötig

---

## 🔁 D) VIEWS – Rollen auswählen

### ❌ ALT (`admin-user-new.ejs`)

```html
<select name="roles[]" multiple>
```

### ✅ NEU

```html
<select name="role_id" required>
  <% roles.forEach(role => { %>
    <option value="<%= role.id %>"><%= role.name %></option>
  <% }) %>
</select>
```

---

## 🔁 E) Rollen bearbeiten View

### ❌ ALT (`checkboxes`)

```html
<input type="checkbox" name="roles">
```

### ✅ NEU

```html
<input type="radio" name="role_id">
```

Oder: **gar keine Rollenbearbeitung mehr**, nur Neuzuweisung.

---

## 5️⃣ PERMISSIONS – bleiben GENAU SO ✅

Das hast du **richtig gebaut** 👏

```txt
role_permissions   → Standardrechte
user_permissions   → Zusatzrechte
```

### Beispiel

```js
// Stellvertretung
Permission.assignToUser(userId, 'facility.deputy_lead');
```

➡️ **Rolle = Jobtitel**
➡️ **Permission = Verantwortung**

---

## 6️⃣ role-resolver.js → ❌ LÖSCHEN

### ❌ ALT

```js
resolveTargetRole(user.roles)
```

### ✅ NEU

```js
user.role.name
```

Keine Priorisierung mehr nötig.
**Eine Rolle = eine Wahrheit.**

---

## 7️⃣ SYSTEMROLLEN vs BUSINESSROLLEN

**Ganz wichtig für den 403-Fehler**

### Empfehlung

```txt
system_role: superadmin | admin | user   (NICHT editierbar)
role_id: Pflegedienstleitung, QMB, ...
permissions: fein granular
```

❌ `Superadmin` darf **keine Business-Rolle** sein
❌ Sonst hast du wieder Chaos

---

## 8️⃣ MIGRATION (sicher)

```sql
-- 1. pro User EINE Rolle auswählen (z.B. MIN(role_id))
UPDATE users u
SET role_id = sub.role_id
FROM (
  SELECT user_id, MIN(role_id) AS role_id
  FROM user_roles
  GROUP BY user_id
) sub
WHERE u.id = sub.user_id;

-- 2. Tabelle löschen
DROP TABLE user_roles;
```

---

## 🎯 FAZIT (klar & ehrlich)

| Thema         | ALT      | NEU             |
| ------------- | -------- | --------------- |
| Rollen        | viele    | **eine**        |
| Rechte        | indirekt | **Permissions** |
| Sicherheit    | Logik    | **Struktur**    |
| SaaS-tauglich | ❌        | ✅               |
| Wartbarkeit   | ❌        | ✅               |

---

Wenn du willst, mache ich dir als Nächstes:

* ✅ **konkrete DB-Migration**
* ✅ **Permission-Namensschema für Stellvertretungen**
* ✅ **Guard-Middleware (hasPermission)**

Sag einfach 👍
