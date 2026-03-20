-- src/core/tenant/init/seed_superadmin.sql
-- Erstbefüllung: Rollen, Permissions, Superadmin-User
-- Version 1.1 – 2025-09-07

-- 1️⃣ Standardrollen einfügen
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

-- 2️⃣ Beispiel-Permissions einfügen
INSERT INTO permissions (key, description) VALUES
  ('user.view', 'Benutzer einsehen'),
  ('user.manage', 'Benutzer verwalten'),
  ('module.dashboard', 'Dashboard anzeigen'),
  ('role.manage', 'Rollen verwalten'),
  ('permission.manage', 'Berechtigungen verwalten')
ON CONFLICT DO NOTHING;

-- 3️⃣ Superadmin-Rolle erhält alle Permissions
INSERT INTO role_permissions (role_id, permission_id)
SELECT 
  (SELECT id FROM roles WHERE name = 'Superadmin'),
  p.id
FROM permissions p
ON CONFLICT DO NOTHING;

-- 4️⃣ Superadmin-Benutzer anlegen (UUID fix, Passwort bcrypt: admin123)
INSERT INTO users (
  id, email, password, name, must_change_pw, created_at
) VALUES (
  '00000000-0000-0000-0000-000000000001',
  'root@sanovia.local',
  '$2a$10$uRXQhk/Y5ZedljM9Zz2.1OHi3OZbAqJo9AG95MeMlfdCVjlvSlq7K', -- Passwort: admin123
  'System Root',
  false,
  now()
)
ON CONFLICT (email) DO NOTHING;

-- 5️⃣ Rolle „Superadmin“ mit dem User verbinden
INSERT INTO user_roles (user_id, role_id)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  (SELECT id FROM roles WHERE name = 'Superadmin')
)
ON CONFLICT DO NOTHING;
