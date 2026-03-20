CREATE TABLE IF NOT EXISTS security_events (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    tenant_id UUID NOT NULL,
    user_id UUID,

    event_type TEXT NOT NULL,

    ip_address TEXT,
    user_agent TEXT,

    metadata JSONB,

    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_security_events_tenant_time
ON security_events (tenant_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_security_events_user_time
ON security_events (user_id, created_at DESC);