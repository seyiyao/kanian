/* =========================================================
   KANIAN Tenant Migration
   ---------------------------------------------------------
   Migration: 20260315_add_template_lock_version
   Ziel: Optimistic Locking für Templates
   Tabelle: begehung_templates
   ========================================================= */

BEGIN;


/* ---------------------------------------------------------
   LOCK VERSION COLUMN
   --------------------------------------------------------- */

ALTER TABLE begehung_templates
ADD COLUMN IF NOT EXISTS lock_version INTEGER NOT NULL DEFAULT 1;


/* ---------------------------------------------------------
   COMMENT
   --------------------------------------------------------- */

COMMENT ON COLUMN begehung_templates.lock_version IS
'Optimistic locking counter for concurrent template editing.';


/* ---------------------------------------------------------
   OPTIONAL PERFORMANCE INDEX
   ---------------------------------------------------------
   Nur für Updates relevant – kein globaler Index nötig.
   --------------------------------------------------------- */

DO $$
BEGIN

IF NOT EXISTS (
    SELECT 1
    FROM pg_indexes
    WHERE indexname = 'idx_templates_lock_version'
) THEN

    CREATE INDEX idx_templates_lock_version
    ON begehung_templates (id, lock_version);

END IF;

END
$$;


COMMIT;