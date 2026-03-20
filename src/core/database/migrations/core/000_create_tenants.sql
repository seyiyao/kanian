-- 000_create_tenants.sql
CREATE TABLE IF NOT EXISTS tenants (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    slug text UNIQUE NOT NULL,
    db_name text NOT NULL,
    host text NOT NULL DEFAULT 'localhost',
    db_user text NOT NULL,
    db_password_enc text NOT NULL,
    is_active boolean DEFAULT true,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),
    name varchar(255) NOT NULL,
    address text,
    contact_email varchar(255),
    slack_webhook_url text,
    teams_webhook_url text,
    secret_ref text
);

-- Indexe
CREATE UNIQUE INDEX IF NOT EXISTS idx_tenants_slug ON tenants(slug);
CREATE INDEX IF NOT EXISTS idx_tenants_active ON tenants(is_active);
CREATE INDEX IF NOT EXISTS idx_tenants_contact_email ON tenants(contact_email);
