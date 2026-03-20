Alles klar. Hier ist ein **haargenauer, risikoarmer Ablauf** – **pro Schritt**: *wo ausführen*, *was genau*, *wie prüfen*, *wie zurückrollen*, und **ohne** dass du Core (`kanian`) und Tenant-DB (`kanian_demo`) vermischst.

Ich gehe davon aus:

* **Core/Meta DB:** `kanian`
* **Tenant DB:** `kanian_demo`
* Demo-Tenant-ID: `431d2998-72ae-47a5-a0b7-e33479b5940c`

---

# A) Tenant-DB `kanian_demo` bereinigen (sicher)

## Schritt A0 – Verbinden + Sicherheits-Backup

**WO:** in `psql`

```sql
\c kanian_demo
```

**Backup (sicherste Variante):** außerhalb von psql (Shell)

```bash
pg_dump -Fc -f kanian_demo_before_fix.dump kanian_demo
```

---

## Schritt A1 – Check: Ist roles sauber auf demo?

**WO:** `kanian_demo`

```sql
SELECT DISTINCT tenant_id FROM roles;
```

**Soll:** nur `431d2998-...`

✅ Das hast du schon.

---

## Schritt A2 – Fix 1: `permissions.label` fehlt (verhindert deinen Crash)

**WO:** `kanian_demo`

**WICHTIG:** in einer Transaktion, damit du notfalls abbrechen kannst.

```sql
BEGIN;

ALTER TABLE permissions
ADD COLUMN IF NOT EXISTS label text;

-- optional: sinnvoller Default für bestehende Daten
UPDATE permissions
SET label = key
WHERE label IS NULL;

COMMIT;
```

**Prüfen:**

```sql
\d permissions
SELECT key, label, tenant_id FROM permissions ORDER BY key LIMIT 10;
```

**Rollback (nur wenn du VOR COMMIT merkst, dass etwas falsch ist):**

```sql
ROLLBACK;
```

> Nach COMMIT wäre Rückbau möglich, aber unnötig – `label` ist harmless und für deinen Code nötig.

---

## Schritt A3 – Fix 2: Unique-Constraint für Permissions richtig setzen (tenantfähig)

**WO:** `kanian_demo`

Erst prüfen, welche Constraints existieren:

```sql
SELECT conname, pg_get_constraintdef(oid)
FROM pg_constraint
WHERE conrelid = 'permissions'::regclass;
```

Dann sicher umstellen:

```sql
BEGIN;

-- alten Unique auf key entfernen (wenn vorhanden)
ALTER TABLE permissions
DROP CONSTRAINT IF EXISTS permissions_key_key;

-- neuen Unique setzen: (key, tenant_id)
ALTER TABLE permissions
ADD CONSTRAINT permissions_key_tenant_unique UNIQUE (key, tenant_id);

COMMIT;
```

**Prüfen:**

```sql
SELECT conname, pg_get_constraintdef(oid)
FROM pg_constraint
WHERE conrelid = 'permissions'::regclass;
```

**Wichtig:** Falls das COMMIT fehlschlägt mit “duplicate key violates unique constraint”, dann existieren Dubletten nach (key, tenant_id). Dann NICHT rumprobieren – dann machst du:

```sql
ROLLBACK;

SELECT key, tenant_id, COUNT(*)
FROM permissions
GROUP BY key, tenant_id
HAVING COUNT(*) > 1;
```

…und ich gebe dir danach ein **100% sicheres Dedup-Skript** (mit “keep newest/keep non-deleted”).

---

## Schritt A4 – Fix 3: `user_roles` muss echte Unique-Regel haben (ON CONFLICT braucht das)

**WO:** `kanian_demo`

### A4.1 Prüfen ob Dubletten existieren

```sql
SELECT user_id, role_id, COUNT(*)
FROM user_roles
GROUP BY user_id, role_id
HAVING COUNT(*) > 1;
```

**Wenn 0 rows:** super → direkt Constraint setzen.

**Wenn rows kommen:** erst Dubletten bereinigen (siehe A4.2).

### A4.2 (nur falls Dubletten) Dubletten sicher entfernen

`user_roles` hat keine eigene `id`, also löschen wir alle bis auf eine.

```sql
BEGIN;

WITH ranked AS (
  SELECT ctid, user_id, role_id,
         ROW_NUMBER() OVER (PARTITION BY user_id, role_id ORDER BY ctid) AS rn
  FROM user_roles
)
DELETE FROM user_roles ur
USING ranked r
WHERE ur.ctid = r.ctid
  AND r.rn > 1;

COMMIT;
```

### A4.3 Unique Constraint setzen

```sql
BEGIN;

ALTER TABLE user_roles
ADD CONSTRAINT user_roles_user_role_unique UNIQUE (user_id, role_id);

COMMIT;
```

### A4.4 Optionale Index-Aufräumung (nicht zwingend, aber sauber)

Du hast mehrere Indizes, die redundant sind. Minimal safe:

```sql
DROP INDEX IF EXISTS idx_user_roles_role_user;
DROP INDEX IF EXISTS idx_user_roles_user_role;
```

> `idx_user_roles_role_id` ist ok. Falls du Performance willst, lässt man eher (user_id, role_id) als Index – aber der Unique-Constraint erzeugt sowieso einen Index.

---

## Schritt A5 – Fix 4: `user_permissions` ebenfalls unique machen

**WO:** `kanian_demo`

### A5.1 Prüfen Dubletten

```sql
SELECT user_id, permission_id, COUNT(*)
FROM user_permissions
GROUP BY user_id, permission_id
HAVING COUNT(*) > 1;
```

### A5.2 Dubletten entfernen (nur falls nötig)

Achtung: `user_permissions` hat ein `id` → noch leichter: wir behalten die kleinste ID.

```sql
BEGIN;

DELETE FROM user_permissions up
USING user_permissions keep
WHERE up.user_id = keep.user_id
  AND up.permission_id = keep.permission_id
  AND up.id > keep.id;

COMMIT;
```

(Alternativ mache ich dir auch hier ein ROW_NUMBER Script wie oben.)

### A5.3 Unique Constraint setzen

```sql
BEGIN;

ALTER TABLE user_permissions
ADD CONSTRAINT user_permissions_user_perm_unique UNIQUE (user_id, permission_id);

COMMIT;
```

---

## Schritt A6 – Abschluss-Checks (Tenant-DB)

**WO:** `kanian_demo`

```sql
-- permissions hat label?
SELECT column_name
FROM information_schema.columns
WHERE table_name='permissions'
ORDER BY ordinal_position;

-- tenant ids sauber?
SELECT DISTINCT tenant_id FROM roles;
SELECT DISTINCT tenant_id FROM permissions;

-- keine Dubletten mehr?
SELECT user_id, role_id, COUNT(*) FROM user_roles GROUP BY user_id, role_id HAVING COUNT(*) > 1;
SELECT user_id, permission_id, COUNT(*) FROM user_permissions GROUP BY user_id, permission_id HAVING COUNT(*) > 1;
```

---

# B) Core/Meta DB `kanian` – Sync-Fehler beheben (ohne Tenant-DB anzufassen)

Die Meldungen:

* `pflege_a`, `pflege_b`, `kunde_a`, `pflege_demo` nicht gefunden

Das ist **rein** ein Thema in `kanian` (Core).

## Schritt B0 – Verbinden

**WO:** `psql`

```sql
\c kanian
```

## Schritt B1 – Prüfen welche Slugs existieren

```sql
SELECT id, slug FROM tenants ORDER BY slug;
```

## Schritt B2 – Entscheidung (sicherste Variante)

Wenn du **nur demo** willst: **Sync-Konfig** so ändern, dass nur `demo` gesynct wird.
➡️ Das ist 0 Risiko für DB.

Wenn du die Slugs wirklich brauchst: **Tenants anlegen** (safe, weil nur Inserts):

```sql
BEGIN;

INSERT INTO tenants (id, slug)
VALUES
(gen_random_uuid(), 'pflege_a'),
(gen_random_uuid(), 'pflege_b'),
(gen_random_uuid(), 'kunde_a'),
(gen_random_uuid(), 'pflege_demo')
ON CONFLICT (slug) DO NOTHING;

COMMIT;
```

**Prüfen:**

```sql
SELECT slug FROM tenants WHERE slug IN ('pflege_a','pflege_b','kunde_a','pflege_demo');
```

---

# C) Ganz wichtig: Was du NICHT tun solltest

❌ **Keine tenants-Daten in `kanian_demo` anlegen** (bei eurer Architektur)
❌ **Keine FK-Constraints zwischen `kanian_demo.roles.tenant_id` und `kanian.tenants`** erzwingen
❌ Nicht “wild” Indizes droppen, ohne zu wissen, ob sie gebraucht werden (ich hab dir oben nur safe redundante genannt)

---

# D) Minimaler “Do-this-now”-Plan (wenn du einfach nur stabil laufen willst)

1. `kanian_demo`: A2 (`permissions.label`) ✅
2. `kanian_demo`: A4 (`user_roles` unique) ✅
3. `kanian_demo`: A5 (`user_permissions` unique) ✅
4. `kanian_demo`: A3 (permission unique (key,tenant_id)) ✅
5. `kanian`: B2 (Sync Slugs fixen ODER Config auf demo) ✅

---

Wenn du mir jetzt sagst, **ob du in permissions bereits Daten hast** (z.B. `SELECT COUNT(*) FROM permissions;`) und ob es **Soft-Deletes** gibt, dann gebe ich dir für Schritt A3 (Unique) notfalls direkt das Dedup-Skript dazu – aber du kannst die obigen Schritte schon exakt so ausführen, ohne etwas kaputt zu machen.
