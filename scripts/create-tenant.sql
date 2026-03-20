-- =========================================
-- KANIAN TENANT PROVISIONING
-- =========================================
-- Usage:
-- \set tenant demo
-- \i scripts/create-tenant.sql
-- =========================================

-- Tenant Name
\echo Creating tenant :tenant

-- Variablen
\set dbname 'kanian_' :tenant
\set username 'kanian_' :tenant '_user'

-- 1️⃣ USER erstellen
DO
$$
BEGIN
   IF NOT EXISTS (
      SELECT FROM pg_roles WHERE rolname = :'username'
   ) THEN
      EXECUTE format(
         'CREATE ROLE %I LOGIN PASSWORD %L',
         :'username',
         md5(random()::text)
      );
   END IF;
END
$$;

-- 2️⃣ Datenbank erstellen
DO
$$
BEGIN
   IF NOT EXISTS (
      SELECT FROM pg_database WHERE datname = :'dbname'
   ) THEN
      EXECUTE format(
         'CREATE DATABASE %I OWNER %I',
         :'dbname',
         :'username'
      );
   END IF;
END
$$;

\echo Database created: :dbname

-- 3️⃣ Verbinden
\connect :dbname

-- 4️⃣ Schema Rechte
GRANT USAGE ON SCHEMA public TO :username;

-- 5️⃣ Tabellenrechte
GRANT SELECT, INSERT, UPDATE, DELETE
ON ALL TABLES IN SCHEMA public
TO :username;

-- 6️⃣ Sequence Rechte
GRANT USAGE, SELECT
ON ALL SEQUENCES IN SCHEMA public
TO :username;

-- 7️⃣ Default Rechte für zukünftige Tabellen
ALTER DEFAULT PRIVILEGES IN SCHEMA public
GRANT SELECT, INSERT, UPDATE, DELETE
ON TABLES
TO :username;

ALTER DEFAULT PRIVILEGES IN SCHEMA public
GRANT USAGE, SELECT
ON SEQUENCES
TO :username;

\echo Tenant provisioning finished