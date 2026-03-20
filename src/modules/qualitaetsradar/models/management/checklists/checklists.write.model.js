const { mapPostgresError } = require('@utils/dbErrorHelper');

module.exports = {
    createChecklist
  };
  
  async function createChecklist(pgClient, { title, mandant_id }) {
    try {
      const res = await pgClient.query(
        `
        INSERT INTO begehungen_pruefbereiche (uuid, mandant_id, titel, aktiv)
        VALUES (gen_random_uuid(), $1, $2, true)
        RETURNING uuid AS id, titel AS title, aktiv, mandant_id
        `,
        [mandant_id, title]
      );
  
      if (res.rowCount === 0) {
        throw new Error('❌ Checkliste konnte nicht erstellt werden.');
      }
  
      return res.rows[0];
    } catch (err) {
      console.error('[DB][Checklisten] ❌ Fehler bei createChecklist:', err);
      throw mapPostgresError(err);
    }
  }
  