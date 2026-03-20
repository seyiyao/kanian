const { v4: uuidv4 } = require('uuid');

async function saveAntwort(
  pgClient,
  {
    mandant_id,
    session_id,
    frage_id,
    antwort,
    kommentar,
    form_nr,
    user_id
  }
) {
  const res = await pgClient.query(
    `
    INSERT INTO begehungen_antworten (
      session_id,
      frage_id,
      antwort,
      kommentar,
      form_nr,
      user_id,
      created_at
    )
    SELECT
      s.uuid,
      $2,
      $3,
      $4,
      $5,
      $6,
      NOW()
    FROM begehungen_sessions s
    WHERE s.uuid = $1
      AND s.mandant_id = $7

    ON CONFLICT (session_id, frage_id)
    DO UPDATE SET
      antwort     = EXCLUDED.antwort,
      kommentar   = EXCLUDED.kommentar,
      form_nr     = EXCLUDED.form_nr,
      user_id     = EXCLUDED.user_id,
      updated_at  = NOW()

    RETURNING *
    `,
    [
      session_id,
      frage_id,
      antwort,
      kommentar,
      form_nr,
      user_id,
      mandant_id
    ]
  );

  if (res.rowCount === 0) {
    throw new Error('Session nicht gefunden oder Zugriff nicht erlaubt.');
  }

  return res.rows[0];
}
module.exports = {
  saveAntwort
};
