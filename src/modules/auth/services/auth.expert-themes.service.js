'use strict';

/**
 * Lädt Expert-Themes für Begehungen
 */

async function loadExpertThemes(client, userId) {

  const res = await client.query(`
    SELECT theme
    FROM begehungen_expert_themes
    WHERE user_id = $1
  `, [userId]);

  return res.rows.map(r => r.theme);
}

module.exports = { loadExpertThemes };