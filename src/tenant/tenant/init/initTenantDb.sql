-- src/core/tenant/init/initTenantDb.sql
-- Basis-Initialisierung für eine neue Tenant-Datenbank
-- Version 1.1 – 2025-09-07

-- 🔑 Session-Tabelle (für Express-Session/PostgresStore)
CREATE TABLE IF NOT EXISTS "session" (
  "sid" VARCHAR NOT NULL,
  "sess" JSON NOT NULL,
  "expire" TIMESTAMP(6) NOT NULL
);

-- Primärschlüssel nur setzen, wenn noch nicht vorhanden
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'session_pkey'
  ) THEN
    ALTER TABLE "session"
      ADD CONSTRAINT "session_pkey" PRIMARY KEY ("sid");
  END IF;
END$$;

-- Index für abgelaufene Sessions
CREATE INDEX IF NOT EXISTS "IDX_session_expire" ON "session" ("expire");
