async function getAnswerSet(pgClient, key, version) {
    const res = await pgClient.query(
      `
      SELECT key, label, scale_definition, version
      FROM answer_sets
      WHERE key = $1 AND version = $2
      `,
      [key, version]
    );
  
    return res.rows[0] || null;
  }
  
  async function getAllAnswerSets(pgClient) {
    const res = await pgClient.query(`
      SELECT
        key,
        label,
        version,
        scale_definition
      FROM answer_sets
      ORDER BY label ASC
    `);
  
    return res.rows.map(r => ({
      key: r.key,
      label: r.label,
      version: r.version,
      werte: Array.isArray(r.scale_definition)
      ? r.scale_definition
      : Object.values(r.scale_definition)
    
      
    
    }));
  }
  
  async function getLatestAnswerSet(pgClient, key) {
    const res = await pgClient.query(
      `
      SELECT key, label, scale_definition, version
      FROM answer_sets
      WHERE key = $1
      ORDER BY version DESC
      LIMIT 1
      `,
      [key]
    );
  
    return res.rows[0] || null;
  }

module.exports = {
  getAnswerSet,
  getAllAnswerSets,
  getLatestAnswerSet
};
  