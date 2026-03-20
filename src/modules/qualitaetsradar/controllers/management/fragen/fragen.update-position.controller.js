const model = require('@qualitaetsradar-models/management/fragen');
const { audit } = require('@utils/audit/audit.helper');
const { isUUID } = require('@utils/type.utils');

module.exports = async function updatePosition(req, res) {
  const mandant_id = req.session?.user?.mandant_id || req.mandant_id;
  const user = req.session?.tenantUser;
  if (!mandant_id || !user) {
    return res.status(401).json({
      success: false,
      message: '❌ Nicht autorisiert.'
    });
  }

  const client = req.pgClient;

  try {
    const { reihenfolge } = req.body;

    // 🔒 1. Struktur prüfen
    if (!Array.isArray(reihenfolge) || reihenfolge.length === 0) {
      return res.status(400).json({
        success: false,
        message: '❌ Ungültige Reihenfolge-Daten.'
      });
    }

    // 🔒 2. UUID-Validierung + Duplikate verhindern
    const unique = new Set();

    for (const id of reihenfolge) {
      if (!isUUID(id)) {
        return res.status(400).json({
          success: false,
          message: '❌ Ungültige Frage-ID in Reihenfolge.'
        });
      }

      if (unique.has(id)) {
        return res.status(400).json({
          success: false,
          message: '❌ Doppelte Einträge in Reihenfolge.'
        });
      }

      unique.add(id);
    }

    await client.query('BEGIN');

    // 🔒 3. Sicherstellen, dass alle Fragen zum Mandanten gehören
    const check = await client.query(
      `
      SELECT uuid
      FROM begehungen_fragen
      WHERE mandant_id = $1
        AND uuid = ANY($2::uuid[])
      `,
      [mandant_id, reihenfolge]
    );

    if (check.rowCount !== reihenfolge.length) {
      await client.query('ROLLBACK');
      return res.status(403).json({
        success: false,
        message: '❌ Ungültige oder fremde Fragen in Reihenfolge.'
      });
    }

    // 🔒 4. Positionsupdate atomar durchführen
    const updated = await model.updateFragenPosition(
      client,
      mandant_id,
      reihenfolge
    );

    await client.query('COMMIT');

    // 🔒 5. Audit nur bei Erfolg
    await audit(
      user,
      mandant_id,
      req.tenantSlug,
      'UPDATE_FRAGEN_POSITION',
      `Reihenfolge von ${reihenfolge.length} Fragen geändert`,
      { count: reihenfolge.length },
      req.originalUrl
    );

    return res.json({
      success: true,
      updated
    });

  } catch (err) {
    try {
      await client.query('ROLLBACK');
    } catch (rollbackErr) {
      console.error(
        '[UPDATE_FRAGEN_POSITION] ROLLBACK failed:',
        rollbackErr.message
      );
    }
    console.error('[UPDATE_FRAGEN_POSITION]', err);

    return res.status(500).json({
      success: false,
      message: '❌ Fehler beim Speichern der Reihenfolge.'
    });
  }
};