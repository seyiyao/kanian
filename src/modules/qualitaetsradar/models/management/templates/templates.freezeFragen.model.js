const { canonicalHash } = require('@utils/canonicalHash.util');

async function freezeFragenForTemplate(
  pgClient,
  template,
  mandant_id,
  user_id
) {

  // 1️⃣ Draft-Fragen laden
  const { rows: draftFragen } = await pgClient.query(
    `
    SELECT *
    FROM begehungen_fragen
    WHERE template_id = $1
      AND mandant_id = $2
      AND aktiv = false
    `,
    [template.id, mandant_id]
  );

  let inserted = 0;
  let skipped = 0;

  for (const t of draftFragen) {

    // 🔒 Hash neu berechnen
    const newHash = canonicalHash({
      mandant_id,
      frage: t.frage,
      answer_set_key: t.answer_set_key,
      answer_set_version: t.answer_set_version,
      pruefbereich_id: t.pruefbereich_id
    });

    // 🔎 Existiert aktive Frage?
    const { rowCount } = await pgClient.query(
      `
      SELECT 1
      FROM begehungen_fragen
      WHERE mandant_id = $1
        AND canonical_hash = $2
        AND aktiv = true
      `,
      [mandant_id, newHash]
    );

    if (rowCount > 0) {
      skipped++;
      continue;
    }

    // ✅ Insert neue aktive Frage
    await pgClient.query(
      `
      INSERT INTO begehungen_fragen (
        uuid,
        mandant_id,
        frage,
        beschreibung,
        answer_set_key,
        answer_set_version,
        position,
        pflichtfeld,
        aktiv,
        pruefbereich_id,
        canonical_hash,
        template_id
      )
      VALUES (
        gen_random_uuid(),
        $1,$2,$3,$4,$5,$6,$7,true,$8,$9,$10
      )
      `,
      [
        mandant_id,
        t.frage,
        t.beschreibung,
        t.answer_set_key,
        t.answer_set_version,
        t.position,
        t.pflichtfeld,
        t.pruefbereich_id,
        newHash,
        t.template_id
      ]
    );

    inserted++;
  }

  return { inserted, skipped };
}

module.exports = { freezeFragenForTemplate };