module.exports = {
    createPruefbereich,
    updatePruefbereich,
    softDeletePruefbereich,
    reactivatePruefbereich
  };
  
  async function createPruefbereich(pgClient, mandant_id, theme, titel) {
    try {
      const res = await pgClient.query(
        `
        INSERT INTO begehungen_pruefbereiche
          (mandant_id, theme, titel, aktiv)
        VALUES ($1, $2, $3, true)
        RETURNING uuid, theme, titel, aktiv::boolean
        `,
        [mandant_id, theme, titel.trim()]
      );
  
      return res.rows[0];
  
    } catch (err) {
  
      if (err.code === '23505') {
        throw new Error('❌ Ein Prüfbereich mit diesem Titel existiert bereits.');
      }
  
      throw err;
    }
  }
  
  async function updatePruefbereich(pgClient, mandant_id, uuid, titel) {
    try {
      const res = await pgClient.query(
        `
        UPDATE begehungen_pruefbereiche
        SET titel = $1
        WHERE uuid = $2
          AND mandant_id = $3
        RETURNING uuid, theme, titel, aktiv::boolean
        `,
        [titel.trim(), uuid, mandant_id]
      );
  
      if (res.rowCount === 0) {
        throw new Error('❌ Prüfbereich nicht gefunden oder kein Zugriff.');
      }
  
      return res.rows[0];
  
    } catch (err) {
  
      // 🔒 Unique-Verletzung sauber behandeln
      if (err.code === '23505') {
        throw new Error('❌ Ein Prüfbereich mit diesem Titel existiert bereits.');
      }
  
      throw err;
    }
  }
  
  async function softDeletePruefbereich(pgClient, mandant_id, uuid) {

    // 🔒 Aktive Fragen?
    const activeFragen = await pgClient.query(
      `
      SELECT 1
      FROM begehungen_fragen
      WHERE pruefbereich_id = $1
        AND mandant_id = $2
        AND aktiv = true
      LIMIT 1
      `,
      [uuid, mandant_id]
    );
  
    if (activeFragen.rowCount > 0) {
      throw new Error(
        '❌ Prüfbereich besitzt aktive Fragen und darf nicht deaktiviert werden.'
      );
    }
  
    // 🔒 Sessions vorhanden?
    const sessions = await pgClient.query(
      `
      SELECT 1
      FROM begehungen_sessions
      WHERE pruefbereich_id = $1
        AND mandant_id = $2
      LIMIT 1
      `,
      [uuid, mandant_id]
    );
  
    if (sessions.rowCount > 0) {
      throw new Error(
        '❌ Prüfbereich besitzt Sessions und darf nicht deaktiviert werden.'
      );
    }
  
    // 🔒 Maßnahmen vorhanden?
    const massnahmen = await pgClient.query(
      `
      SELECT 1
      FROM begehungen_massnahmen
      WHERE pruefbereich_id = $1
        AND mandant_id = $2
      LIMIT 1
      `,
      [uuid, mandant_id]
    );
  
    if (massnahmen.rowCount > 0) {
      throw new Error(
        '❌ Prüfbereich besitzt Maßnahmen und darf nicht deaktiviert werden.'
      );
    }
  
    const res = await pgClient.query(
      `
      UPDATE begehungen_pruefbereiche
      SET aktiv = false
      WHERE uuid = $1
        AND mandant_id = $2
      RETURNING uuid, theme, titel, aktiv::boolean
      `,
      [uuid, mandant_id]
    );
  
    if (res.rowCount === 0) {
      throw new Error('❌ Prüfbereich nicht gefunden oder kein Zugriff.');
    }
  
    return res.rows[0];
  }
  
  async function reactivatePruefbereich(pgClient, mandant_id, uuid) {
    const res = await pgClient.query(
      `
      UPDATE begehungen_pruefbereiche
      SET aktiv = true
      WHERE uuid = $1
        AND mandant_id = $2
      RETURNING uuid, theme, titel, aktiv::boolean
      `,
      [uuid, mandant_id]
    );
  
    if (res.rowCount === 0) {
      throw new Error('❌ Prüfbereich nicht gefunden oder kein Zugriff.');
    }
  
    return res.rows[0];
  }
  