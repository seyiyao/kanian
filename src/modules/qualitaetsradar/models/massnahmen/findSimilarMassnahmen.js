const { normalizeAnswer } = require('@utils/normalizeAnswer.util');

async function findSimilarMassnahmen(pgClient, mandant_id, text, limit = 5) {
  if (!text) return [];

  const normalizedText = normalizeAnswer(text);
  if (!normalizedText || normalizedText === '—') return [];

  const res = await pgClient.query(
    `
    SELECT
      m.uuid,
      m.massnahme_text,
      m.beschreibung,
      t.ticket_nr
    FROM begehungen_massnahmen m
    LEFT JOIN tickets t 
      ON t.id = m.ticket_id
     AND t.tenant_id = m.mandant_id
    WHERE m.mandant_id = $1
      AND (
        t.status IS NULL
        OR t.status NOT IN ('verified','closed','archived')
      )
      AND (
        m.massnahme_text ILIKE $2
        OR m.beschreibung ILIKE $2
      )
    ORDER BY m.erstellt_am DESC
    LIMIT $3
    `,
    [mandant_id, `%${normalizedText}%`, limit]
  );
  return res.rows;
}

module.exports = findSimilarMassnahmen;