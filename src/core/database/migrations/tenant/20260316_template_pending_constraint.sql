BEGIN;

-- ----------------------------------------------------
-- verhindert mehrere pending Templates pro Theme
-- ----------------------------------------------------

CREATE UNIQUE INDEX IF NOT EXISTS
uniq_pending_template_per_theme
ON begehung_templates (tenant_id, theme)
WHERE status = 'pending';


COMMENT ON INDEX uniq_pending_template_per_theme IS
'Prevents multiple templates in review (pending) per tenant/theme.';


COMMIT;