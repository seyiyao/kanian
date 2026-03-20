/**
 * 📖 Templates – READ MODEL
 * Regelkonform:
 * - QMB: alles
 * - Expert: nur eigenes Theme, optional nur active
 */
async function getAllTemplates(pgClient, tenant_id) {

  const res = await pgClient.query(
    `
    SELECT
      t.*,
      COUNT(DISTINCT f.uuid) AS fragen_count

    FROM begehung_templates t

    LEFT JOIN begehungen_fragen f
      ON f.template_id = t.id
      AND f.mandant_id = t.tenant_id
      AND f.aktiv = true

    WHERE t.tenant_id = $1

    GROUP BY t.id
    ORDER BY t.created_at DESC
    `,
    [tenant_id]
  );

  return res.rows;
}

async function getTemplatesByTheme(
  pgClient,
  tenant_id,
  theme,
  { onlyActive = false } = {}
) {

  const conditions = ['t.tenant_id = $1', 't.theme = $2'];
  const params = [tenant_id, theme];

  if (onlyActive) {
    conditions.push("t.status = 'active'");
  }

  const res = await pgClient.query(
    `
    SELECT
      t.*,
      COUNT(DISTINCT f.uuid) AS fragen_count

    FROM begehung_templates t

    LEFT JOIN begehungen_fragen f
      ON f.template_id = t.id
      AND f.mandant_id = t.tenant_id
      AND f.aktiv = true

    WHERE ${conditions.join(' AND ')}

    GROUP BY t.id
    ORDER BY t.created_at DESC
    `,
    params
  );

  return res.rows;
}

async function getActiveTemplates(pgClient, tenant_id) {
  const res = await pgClient.query(
    `
    SELECT
      t.*,
      COUNT(DISTINCT f.uuid) AS fragen_count
    FROM begehung_templates t
    LEFT JOIN begehungen_fragen f
      ON f.template_id = t.id
      AND f.mandant_id = t.tenant_id
      AND f.aktiv = true
    WHERE t.tenant_id = $1
      AND t.status = 'active'
    GROUP BY t.id
    ORDER BY t.created_at DESC
    `,
    [tenant_id]
  );

  return res.rows;
}

async function getActiveTemplateById(pgClient, tenant_id, template_id) {
  const res = await pgClient.query(
    `
    SELECT *
    FROM begehung_templates
    WHERE id = $1
      AND tenant_id = $2
      AND status = 'active'
    `,
    [template_id, tenant_id]
  );

  return res.rows[0] || null;
}

async function getTemplateById(pgClient, tenant_id, template_id) {
  const res = await pgClient.query(
    `
    SELECT *
    FROM begehung_templates
    WHERE id = $1
      AND tenant_id = $2
    `,
    [template_id, tenant_id]
  );

  return res.rows[0] || null;
}

async function getTemplateQuestions(
  pgClient,
  tenant_id,
  template_id
) {
  const { rows } = await pgClient.query(
    `
    SELECT *
    FROM begehungen_fragen
    WHERE mandant_id = $1
      AND template_id = $2
      AND aktiv = true
    ORDER BY position ASC
    `,
    [tenant_id, template_id]
  );

  return rows;
}

module.exports = {
  getAllTemplates,
  getTemplatesByTheme,
  getActiveTemplates,
  getActiveTemplateById,
  getTemplateById,
  getTemplateQuestions
};
