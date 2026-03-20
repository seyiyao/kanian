module.exports = {
  createSession,
  getSessionById,
  getSessionStats,
  getRecentSessions
};

/**
 * 🧾 Session erstellen (Option A)
 * - Prüfbereich ist Pflicht
 * - Template OPTIONAL
 */
async function createSession(pgClient, data) {
  if (!data?.mandant_id) throw new Error('mandant_id manquant');
  if (!data?.user_id) throw new Error('user_id manquant');
  if (!data?.user_name) throw new Error('user_name manquant');
  if (!data?.pruefbereich_id) throw new Error('pruefbereich_id manquant');

  const res = await pgClient.query(
    `
    INSERT INTO begehungen_sessions (
      mandant_id,
      durchfuehrender_user_id,
      durchfuehrender_name,
      pruefbereich_id,
      status
    )
    VALUES ($1,$2,$3,$4,'offen')
    RETURNING *
    `,
    [
      data.mandant_id,
      data.user_id,
      data.user_name,
      data.pruefbereich_id
    ]
  );

  return res.rows[0];
}


/**
 * 🔎 Session laden (Mandanten-sicher)
 */
async function getSessionById(pgClient, session_id, mandant_id) {
  const res = await pgClient.query(
    `
    SELECT *
    FROM begehungen_sessions
    WHERE uuid = $1
      AND mandant_id = $2
    `,
    [session_id, mandant_id]
  );

  return res.rows[0] || null;
}

/**
 * 📊 Session Stats für Dashboard
 */
/**
 * 📊 Session Stats für Dashboard
 */
async function getSessionStats(pgClient, mandant_id) {
  const res = await pgClient.query(
    `
    SELECT
      COUNT(*) FILTER (WHERE status = 'offen')         AS running,
      COUNT(*) FILTER (WHERE status = 'abgeschlossen') AS completed,
      COUNT(*) FILTER (WHERE status = 'abgebrochen')   AS cancelled
    FROM begehungen_sessions
    WHERE mandant_id = $1
    `,
    [mandant_id]
  );

  return res.rows[0];
}

/**
 * 📊 Letzte Sessions (Dashboard Activity)
 * Mandantensicher + Kategorie integriert
 */
async function getRecentSessions(pgClient, mandant_id, limit = 10) {
  const res = await pgClient.query(
    `
    SELECT
      s.uuid,
      s.durchfuehrung AS created_at,
      s.durchfuehrender_name,
      pb.titel AS kategorie_titel
    FROM begehungen_sessions s
    LEFT JOIN begehungen_pruefbereiche pb
      ON pb.uuid = s.pruefbereich_id
    WHERE s.mandant_id = $1
    ORDER BY s.durchfuehrung DESC
    LIMIT $2
    `,
    [mandant_id, limit]
  );

  return res.rows;
}
