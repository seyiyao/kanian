async function getById(pgClient, massnahme_id, mandant_id) {
    const res = await pgClient.query(
      `
      SELECT *
      FROM begehungen_massnahmen
      WHERE uuid = $1
        AND mandant_id = $2
      LIMIT 1
      `,
      [massnahme_id, mandant_id]
    );
  
    return res.rows[0] || null;
  }
  
  module.exports = getById;