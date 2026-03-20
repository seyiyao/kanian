async function addBestaetigung(pgClient, {
    mandant_id,
    massnahme_id,
    user_id,
    session_id,
    antwort,
    kommentar
  }) {
    const res = await pgClient.query(
      `
      INSERT INTO massnahmen_bestaetigungen (
        massnahme_id,
        user_id,
        session_id,
        antwort,
        kommentar
      )
      SELECT
        m.uuid,
        $3,
        $4,
        $5,
        $6
      FROM begehungen_massnahmen m
      WHERE m.uuid = $1
        AND m.mandant_id = $2
      RETURNING *
      `,
      [
        massnahme_id,
        mandant_id,
        user_id,
        session_id,
        antwort,
        kommentar
      ]
    );
  
    if (res.rowCount === 0) {
      throw new Error('Maßnahme nicht gefunden oder Zugriff nicht erlaubt.');
    }
  
    return res.rows[0];
  }
  
  module.exports = addBestaetigung;