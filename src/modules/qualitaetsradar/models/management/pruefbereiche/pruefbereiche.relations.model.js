module.exports = {
  assignFrageToPruefbereich,
  removeFrageFromPruefbereich
};

// ==========================
// 🔗 Fragen ↔ Prüfbereiche
// ==========================

async function assignFrageToPruefbereich(
  pgClient,
  frage_id,
  pruefbereich_id,
  mandant_id
) {
  // 🔒 Prüfen ob Frage bereits einen Prüfbereich hat
  const existing = await pgClient.query(
    `
    SELECT 1
    FROM begehungen_fragen_pruefbereiche fpb
    JOIN begehungen_fragen f ON f.uuid = fpb.frage_id
    WHERE fpb.frage_id = $1
      AND f.mandant_id = $2
    `,
    [frage_id, mandant_id]
  );

  if (existing.rowCount > 0) {
    throw new Error(
      '❌ Frage ist bereits einem Prüfbereich zugeordnet.'
    );
  }

  const res = await pgClient.query(
    `
    INSERT INTO begehungen_fragen_pruefbereiche (
      frage_id,
      pruefbereich_id
    )
    SELECT
      f.uuid,
      p.uuid
    FROM begehungen_fragen f
    JOIN begehungen_pruefbereiche p
      ON p.uuid = $2
    WHERE f.uuid = $1
      AND f.mandant_id = $3
      AND p.mandant_id = $3
    RETURNING *
    `,
    [
      frage_id,
      pruefbereich_id,
      mandant_id
    ]
  );

  if (res.rowCount === 0) {
    throw new Error(
      '❌ Frage oder Prüfbereich nicht gefunden oder kein Zugriff.'
    );
  }

  return res.rows[0];
}

async function removeFrageFromPruefbereich(
  pgClient,
  frage_id,
  pruefbereich_id,
  mandant_id
) {
  await pgClient.query(
    `
    DELETE FROM begehungen_fragen_pruefbereiche fpb
    USING begehungen_fragen f
    WHERE fpb.frage_id = f.uuid
      AND fpb.frage_id = $1
      AND fpb.pruefbereich_id = $2
      AND f.mandant_id = $3
    `,
    [frage_id, pruefbereich_id, mandant_id]
  );
}