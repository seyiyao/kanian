 public | password_history                      | table | sanovia_user
 public | password_resets                       | table | sanovia_user
 public | reset_tokens                          | table | sanovia_user

## ✅ Gehören in die **Tenant-DB** (`sanovia_demo`)

Alles, was **Mandantendaten** enthält, also Inhalte, Prozesse, Materialien usw.:

* **QMH (Qualitätsmanagement Handbuch):**
  `qmh_*` Tabellen (Chapters, Documents, Standards, Sections, …, Audit Log)
* **Quality:**
  `quality_*` Tabellen (Complaints, Incidents, Audit Log, …)
* **Materialwirtschaft:**
  `material_*`, `materials_*`, `inventory`, `geraete_*`, `mpg_inventory`, …
* **Facility Management:**
  `facility_*` Tabellen (Aufgaben, Bereiche, Zuweisungen, Logs, …)
* **Begehungen / Audits:**
  `begehungen_*`, `begehungspunkte`
* **Schulungen:**
  `trainings`, `training_participants`, `training_completions`, `quizzes`
* **Ticketsystem:**
  `tickets`, `ticket_comments`, `ticket_history`
* **Kalender & Kommunikation:**
  `kalender_events`, `calendar_notes`, `meldungen`, `push_subscriptions`
* **Sonstiges Tenant-spezifisch:**
  `bereiche`, `certificates`, `uploads`, `comments`, `recurring_tasks`, `job_logs`, `maintenance_*`

👉 Diese bleiben in jeder Tenant-DB separat.

---

## ⚠️ Gehören eigentlich in die **Zentrale** (nur 1× global)

* **User & Rollenverwaltung:**
  `users`, `roles`, `permissions`, `user_roles`, `user_permissions`, `role_permissions`
  → Diese haben wir **zentral in `sanovia`** bereits vereinheitlicht.
* **Auth & Security:**
  `password_history`, `password_resets`, `reset_tokens`, `sessions`
  → Ebenfalls zentral geregelt.
* **Tenants:**
  `tenants` → gehört **nur in Zentrale**, nicht in jede Tenant-DB.
* **Audit Logs global:**
  `audit_log` (zentral).
  In den Tenant-DBs brauchen wir nur **Fachmodul-Audit-Logs** (`qmh_audit_log`, `quality_audit_log`), die wir später vereinheitlichen.

👉 Diese Tabellen in `sanovia_demo` sind **Redundanz** und sollten langfristig **bereinigt werden** (Migration + Drop).

---

## ❌ Offensichtliche Altlasten / falsch platziert

* `admin_actions` → gehört in **Zentrale** (Admin-Aktivitäten).
* `responsible_users` → gehört in Tenant-DB (Materialverantwortliche) → dort also behalten.
* `users_backup` → nur eine **alte Migrationstabelle**, kann nach Prüfung gelöscht werden.
* `audit_logs_permissions`, `backup_material_order_status_log` → klingen nach **temporär/test** → prüfen, ggf. löschen.
* `mandanten` → Dublette von `tenants` → gehört nicht hier.
* `session` (Singular) → vermutlich Altlast, da `sessions` existiert.
* `user_role_history` → prüfen, ob gebraucht. Klingt wie ein Reporting-Log, gehört evtl. in Tenant.

---

## 📋 Vorschlag für `sanovia_demo`

1. **Prüfen & Backup** der verdächtigen Tabellen:

   * `admin_actions`, `users`, `roles`, `permissions`, `user_roles`, `user_permissions`, `password_*`, `reset_tokens`, `sessions`, `tenants`, `mandanten`, `users_backup`, `audit_log` (zentralisiert vorhanden).
2. Danach Schrittweise:

   * Tenant-DB bereinigen: alle Tabellen entfernen, die in der **Zentrale** gepflegt werden.
   * QMH + Quality Audit Logs in eine einheitliche `audit_log` pro Tenant-DB migrieren (wie wir’s skizziert hatten).
   * Altlasten (`*_backup`, `session` statt `sessions`, doppelte `mandanten`) löschen.