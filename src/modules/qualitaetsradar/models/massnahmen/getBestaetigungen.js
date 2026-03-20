async function getBestaetigungen(pgClient, { tenant_id, massnahme_id }) {
    const res = await pgClient.query(
      `
      SELECT
        b.*,
        u.name AS user_name,
        s.durchfuehrung
      FROM massnahmen_bestaetigungen b
      JOIN begehungen_massnahmen m
        ON m.uuid = b.massnahme_id
      LEFT JOIN users u
        ON u.id = b.user_id
      LEFT JOIN begehungen_sessions s
        ON s.uuid = b.session_id
      WHERE b.massnahme_id = $1
        AND m.mandant_id = $2
      ORDER BY b.created_at ASC
      `,
      [massnahme_id, tenant_id]
    );
  
    return res.rows;
  }
  
  module.exports = getBestaetigungen;