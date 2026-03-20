-- src/core/tenant/init/init_full_1_1.sql
-- Kombiniertes Master-Skript für neue Tenant-Datenbanken
-- Version 1.1 – 2025-09-07

/* ===========================================================
   1️⃣ Session-Tabelle (für Express-Session/PostgresStore)
   =========================================================== */
CREATE TABLE IF NOT EXISTS "session" (
  "sid" VARCHAR NOT NULL,
  "sess" JSON NOT NULL,
  "expire" TIMESTAMP(6) NOT NULL
);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'session_pkey'
  ) THEN
    ALTER TABLE "session"
      ADD CONSTRAINT "session_pkey" PRIMARY KEY ("sid");
  END IF;
END$$;

CREATE INDEX IF NOT EXISTS "IDX_session_expire" ON "session" ("expire");


/* ===========================================================
   2️⃣ Standardrollen einfügen
   =========================================================== */
INSERT INTO roles (name) VALUES
  ('Superadmin'),
  ('Admin'),
  ('Pflegefachkraft'),
  ('Pflegehilfskraft'),
  ('Azubi/FSJ/Praktikant'),
  ('Praxisanleitung'),
  ('Stellvertretende PDL'),
  ('Wohnbereichsleitung'),
  ('Haustechniker'),
  ('Technische Leitung'),
  ('Sicherheitsbeauftragte'),
  ('Brandschutzbeauftragte'),
  ('Hygienebeauftragte'),
  ('Sozialdienstleitung'),
  ('Soziale Betreuung'),
  ('Casemanager'),
  ('Hauswirtschaftsleitung'),
  ('Reinigungskraft'),
  ('Wäschereimitarbeiter'),
  ('Küchenhilfe'),
  ('Verwaltung'),
  ('Ehrenamtliche'),
  ('Externe Therapeuten'),
  ('Externe Prüfer (Nur-Lesen)'),
  ('Datenschutzbeauftragte'),
  ('Einrichtungsleitung'),
  ('QMB'),
  ('Geschäftsführer'),
  ('IT-Leitung'),
  ('Pflegedienstleitung'),
  ('Hauswirtschaftsleitung (Lager)'),
  ('Haustechnik-Vorarbeiter'),
  ('Hausversorgung'),
  ('Praxisanleiter')
ON CONFLICT DO NOTHING;


/* ===========================================================
   3️⃣ Beispiel-Permissions einfügen
   =========================================================== */
INSERT INTO permissions (key, description) VALUES
  ('user.view', 'Benutzer einsehen'),
  ('user.manage', 'Benutzer verwalten'),
  ('module.dashboard', 'Dashboard anzeigen'),
  ('role.manage', 'Rollen verwalten'),
  ('permission.manage', 'Berechtigungen verwalten')
ON CONFLICT DO NOTHING;


/* ===========================================================
   4️⃣ Superadmin-Rolle mit allen Permissions verknüpfen
   =========================================================== */
INSERT INTO role_permissions (role_id, permission_id)
SELECT 
  (SELECT id FROM roles WHERE name = 'Superadmin'),
  p.id
FROM permissions p
ON CONFLICT DO NOTHING;


/* ===========================================================
   5️⃣ Superadmin-User einfügen (falls nicht vorhanden)
   UUID fix: 00000000-0000-0000-0000-000000000001
   Passwort: admin123 (bcrypt-Hash)
   =========================================================== */
INSERT INTO users (
  id, email, password, name, must_change_pw, created_at
) VALUES (
  '00000000-0000-0000-0000-000000000001',
  'root@sanovia.local',
  '$2a$10$uRXQhk/Y5ZedljM9Zz2.1OHi3OZbAqJo9AG95MeMlfdCVjlvSlq7K', -- admin123
  'System Root',
  false,
  now()
)
ON CONFLICT (email) DO NOTHING;


/* ===========================================================
   6️⃣ Superadmin mit Rolle verbinden
   =========================================================== */
INSERT INTO user_roles (user_id, role_id)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  (SELECT id FROM roles WHERE name = 'Superadmin')
)
ON CONFLICT DO NOTHING;

-- ✅ Fertig: DB initialisiert + Superadmin gesetzt
