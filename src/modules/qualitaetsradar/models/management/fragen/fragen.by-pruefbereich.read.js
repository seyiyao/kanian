/**
 * 🔎 Fragen nach exakt einem Prüfbereich laden (mit Pagination)
 *
 * Enterprise-konform:
 * - Tenant Isolation
 * - Soft Delete
 * - Kein N+1
 * - LIMIT / OFFSET in DB
 * - COUNT separat
 */

async function getFragenByPruefbereich(
    pgClient,
    mandant_id,
    pruefbereich_id,
    { limit = 20, offset = 0 } = {}
  ) {
    if (!pgClient) {
      throw new Error('DB Client fehlt.');
    }
  
    if (!mandant_id || !pruefbereich_id) {
      throw new Error('Fehlende Parameter für getFragenByPruefbereich.');
    }
  
    // 🔹 Gesamtanzahl
    const countRes = await pgClient.query(
      `
      SELECT COUNT(*)::int AS total
      FROM begehungen_fragen
      WHERE mandant_id = $1
        AND pruefbereich_id = $2
        AND aktiv = true
      `,
      [mandant_id, pruefbereich_id]
    );
  
    const totalCount = countRes.rows[0].total;
  
    // 🔹 Paginierte Daten
    const res = await pgClient.query(
      `
      SELECT
        f.*,
    
        EXISTS (
          SELECT 1
          FROM frage_issues fi
          WHERE fi.frage_id = f.uuid
            AND fi.status = 'open'
            AND fi.tenant_id = $1
        ) AS has_issue
    
      FROM begehungen_fragen f
      WHERE f.mandant_id = $1
        AND f.pruefbereich_id = $2
        AND f.aktiv = true
      ORDER BY f.position ASC
      LIMIT $3 OFFSET $4
      `,
      [mandant_id, pruefbereich_id, limit, offset]
    );
  
    const rows = res.rows.map(row => ({
      ...row,
      pruefbereich: {
        uuid: row.pruefbereich_id,
        titel: row.pruefbereich_titel,
        theme: row.pruefbereich_theme
      }
    }));
  
    return {
      rows,
      totalCount
    };
  }
  
  module.exports = {
    getFragenByPruefbereich
  };