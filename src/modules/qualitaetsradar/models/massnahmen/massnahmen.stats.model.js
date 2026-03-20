async function getStats(pgClient, mandant_id, options = {}) {

  const { from, to, kategorie, themes } = options;

  const conditions = ['m.mandant_id = $1'];
  const params = [mandant_id];
  let i = 2;

  if (from) {
    conditions.push(`s.durchfuehrung >= $${i++}`);
    params.push(from);
  }

  if (to) {
    conditions.push(`s.durchfuehrung <= $${i++}`);
    params.push(to);
  }

  if (kategorie) {
    conditions.push(`s.pruefbereich_id = $${i++}`);
    params.push(kategorie);
  }

  // 🔐 Theme Scope für Expert
  if (themes && Array.isArray(themes) && themes.length > 0) {
    conditions.push(`pb.theme = ANY($${i++})`);
    params.push(themes);
  }

  const res = await pgClient.query(
`
SELECT
  pb.titel AS kategorie,
  COUNT(*) FILTER (WHERE m.status = 'offen') AS offene_massnahmen,
  COUNT(*) FILTER (WHERE m.status = 'erledigt') AS erledigte_massnahmen,
  ROUND(
    AVG(
      EXTRACT(EPOCH FROM (
        COALESCE(m.erledigt_am, NOW()) - m.erstellt_am
      )) / 86400
    ),
    1
  ) AS avg_bearbeitungszeit_tage,
  COUNT(*) FILTER (
    WHERE m.status = 'offen'
      AND t.due_date IS NOT NULL
      AND t.due_date < NOW()
  ) AS overdue
FROM begehungen_massnahmen m
LEFT JOIN tickets t
  ON t.id = m.ticket_id
 AND t.tenant_id = m.mandant_id
JOIN begehungen_sessions s
  ON s.uuid = m.session_id
LEFT JOIN begehungen_pruefbereiche pb
  ON pb.uuid = s.pruefbereich_id
WHERE ${conditions.join(' AND ')}
GROUP BY pb.titel
ORDER BY pb.titel
`,
    params
  );

  return res.rows;
}


async function getMassnahmenStats(pgClient, mandant_id) {

  const res = await pgClient.query(
    `
    SELECT

      COUNT(*) FILTER (
        WHERE
          m.status = 'offen'
          AND (
            t.status IS NULL
            OR t.status IN (
              'open',
              'in_progress',
              'ready_for_review',
              'reopened'
            )
          )
      ) AS open,

      COUNT(*) FILTER (
        WHERE
          m.status = 'erledigt'
          OR t.status IN ('closed','done','resolved')
      ) AS done,

      COUNT(*) FILTER (
        WHERE
          m.status = 'offen'
          AND (
            t.status IS NULL
            OR t.status NOT IN ('closed','done','resolved')
          )
          AND t.due_date IS NOT NULL
          AND t.due_date < NOW()
      ) AS overdue

    FROM begehungen_massnahmen m

    LEFT JOIN tickets t
      ON t.id = m.ticket_id
     AND t.tenant_id = m.mandant_id

    WHERE m.mandant_id = $1
    `,
    [mandant_id]
  );

  return res.rows[0];
}

async function getMassnahmenStatsByThemes(
  pgClient,
  mandant_id,
  themes
) {

  const res = await pgClient.query(
    `
    SELECT

      COUNT(*) FILTER (
        WHERE m.status = 'offen'
      ) AS open,

      COUNT(*) FILTER (
        WHERE m.status = 'erledigt'
      ) AS done,

      COUNT(*) FILTER (
        WHERE m.status = 'offen'
          AND t.due_date IS NOT NULL
          AND t.due_date < NOW()
      ) AS overdue

    FROM begehungen_massnahmen m

    JOIN begehungen_sessions s
      ON s.uuid = m.session_id

    JOIN begehungen_pruefbereiche pb
      ON pb.uuid = s.pruefbereich_id

    LEFT JOIN tickets t
      ON t.id = m.ticket_id
     AND t.tenant_id = m.mandant_id

    WHERE m.mandant_id = $1
      AND pb.theme = ANY($2)
    `,
    [mandant_id, themes]
  );

  return res.rows[0];
}

module.exports = {
  getStats,
  getMassnahmenStats,
  getMassnahmenStatsByThemes
};