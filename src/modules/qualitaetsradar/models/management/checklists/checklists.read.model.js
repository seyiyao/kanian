module.exports = {
    getAllChecklists
  };
  
  async function getAllChecklists(pgClient, mandant_id) {
    try {
      const res = await pgClient.query(
        `
        SELECT
          uuid AS id,
          titel AS title,
          aktiv,
          mandant_id,
          theme,
          position
        FROM begehungen_pruefbereiche
        WHERE mandant_id = $1
        ORDER BY position ASC, titel ASC
        `,
        [mandant_id]
      );
  
      return res.rows;
    } catch (err) {
      console.error('[DB][Checklisten] ❌ Fehler bei getAllChecklists:', err);
      throw new Error('❌ Fehler beim Laden der Checklisten.');
    }
  }
  