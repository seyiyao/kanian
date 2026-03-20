-- 📁 src/core/tenant/migrations/20251104_add_tenant_columns_uploads.sql
-- 🔹 Ergänzt tenant_id & tenant_slug in uploads, falls nicht vorhanden

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
     WHERE table_name='uploads' AND column_name='tenant_id'
  ) THEN
    ALTER TABLE uploads ADD COLUMN tenant_id uuid NULL;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
     WHERE table_name='uploads' AND column_name='tenant_slug'
  ) THEN
    ALTER TABLE uploads ADD COLUMN tenant_slug text NULL;
  END IF;
END $$;
