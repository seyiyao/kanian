/**
 * 📖 Templates – DISTINCT THEMES
 * Liefert alle Themes eines Mandanten deterministisch.
 * Nur tenant-isoliert.
 */

async function getDistinctThemes(pgClient, tenant_id) {

    if (!tenant_id) {
      throw new Error('tenant_id fehlt bei getDistinctThemes');
    }
  
    const { rows } = await pgClient.query(
      `
      SELECT DISTINCT theme
      FROM begehung_templates
      WHERE tenant_id = $1
      ORDER BY theme ASC
      `,
      [tenant_id]
    );
  
    return rows.map(r => r.theme);
  }
  
  module.exports = {
    getDistinctThemes
  };