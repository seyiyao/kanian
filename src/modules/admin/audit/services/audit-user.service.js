'use strict';

exports.getUserDetails = async (req, res) => {

  try {

    if (!req.hasPermission?.('users.view')) {
      return res.status(403).json({
        error: 'Keine Berechtigung.'
      });
    }

    const userId = req.params.uuid;

    if (!userId) {
      return res.status(400).json({
        error: 'Ungültige User-ID.'
      });
    }

    const result = await req.pgClient.query(
      `
      SELECT id, name, email, role
      FROM users
      WHERE id = $1
      LIMIT 1
      `,
      [userId]
    );

    if (!result.rows.length) {
      return res.status(404).json({
        error: 'User nicht gefunden.'
      });
    }

    res.json(result.rows[0]);

  } catch (err) {

    console.error('[Audit] User lookup error:', err);

    res.status(500).json({
      error: 'Fehler beim Laden des Users.'
    });

  }

};