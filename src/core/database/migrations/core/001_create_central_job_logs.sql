-- 001_create_central_job_logs.sql
CREATE TABLE IF NOT EXISTS central_job_logs (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    tenant_id uuid NOT NULL,
    tenant_slug text NOT NULL,
    job_name text NOT NULL,
    status text NOT NULL,
    detail text,
    executed_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (id, executed_at)
) PARTITION BY RANGE (executed_at);

-- Indexe im Parent
CREATE INDEX IF NOT EXISTS idx_cjl_executed_at ON central_job_logs (executed_at DESC);
CREATE INDEX IF NOT EXISTS idx_cjl_jobname ON central_job_logs (job_name);
CREATE INDEX IF NOT EXISTS idx_cjl_status ON central_job_logs (status);
CREATE INDEX IF NOT EXISTS idx_cjl_tenant ON central_job_logs (tenant_id);
CREATE INDEX IF NOT EXISTS idx_cjl_tenant_slug ON central_job_logs (tenant_slug);

-- Partitionen
CREATE TABLE IF NOT EXISTS central_job_logs_2025
    PARTITION OF central_job_logs
    FOR VALUES FROM ('2025-01-01 00:00:00+00') TO ('2026-01-01 00:00:00+00');

CREATE TABLE IF NOT EXISTS central_job_logs_2026
    PARTITION OF central_job_logs
    FOR VALUES FROM ('2026-01-01 00:00:00+00') TO ('2027-01-01 00:00:00+00');
