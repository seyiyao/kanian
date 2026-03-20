const { canonicalHash } = require('@utils/canonicalHash.util');

async function createTemplate(pgClient, {
  mandant_id,
  theme,
  created_by
}) {
  const { rows } = await pgClient.query(
    `
    INSERT INTO begehung_templates (
      tenant_id,
      theme,
      status,
      version,
      created_by
    )
    VALUES ($1, $2, 'draft', 1, $3)
    RETURNING *
    `,
    [mandant_id, theme, created_by]
  );

  return rows[0];
}

async function approveTemplate(
  pgClient,
  template_id,
  tenant_id,
  user_id,
  lock_version
) {

  const { rows } = await pgClient.query(
    `
    UPDATE begehung_templates
    SET
      status = 'active',
      version = version + 1,
      approved_by = $3,
      approved_at = NOW(),
      lock_version = lock_version + 1
    WHERE id = $1
      AND tenant_id = $2
      AND status = 'draft' -- ✅ FIX HIER
      AND lock_version = $4
    RETURNING *
    `,
    [template_id, tenant_id, user_id, lock_version]
  );

  return rows[0] || null;
}

module.exports = {
  createTemplate,
  approveTemplate
};