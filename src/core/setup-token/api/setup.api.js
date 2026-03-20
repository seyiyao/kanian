'use strict';

const express = require('express');
const router = express.Router();
const corePool = require('@core/database/corePool');

/**
 * 🔐 INTERNAL ONLY MIDDLEWARE
 * Blockiert externe Zugriffe (nur localhost erlaubt)
 */
router.use((req, res, next) => {
  const ip = req.ip || req.connection.remoteAddress;

  if (!ip.includes('127.0.0.1') && !ip.includes('::1')) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  next();
});

/**
 * 🔎 Verify Setup Token
 */
router.post('/verify', async (req, res) => {
  const { token } = req.body;

  if (!token) {
    return res.json({ valid: false });
  }

  try {
    const result = await corePool.query(
      `SELECT id, tenant
       FROM setup_invites
       WHERE token = $1
       AND used = false
       AND expires_at > NOW()`,
      [token]
    );

    if (!result.rows.length) {
      return res.json({ valid: false });
    }

    const invite = result.rows[0];

    await corePool.query(
      `UPDATE setup_invites
       SET used = true
       WHERE id = $1`,
      [invite.id]
    );

    return res.json({
      valid: true,
      tenant: invite.tenant
    });

  } catch (err) {
    console.error('Setup verify error:', err);
    return res.status(500).json({ valid: false });
  }
});

/**
 * ✅ Activate Tenant
 */
router.post('/activate', async (req, res) => {
  const { tenant } = req.body;

  if (!tenant) {
    return res.status(400).json({ success: false });
  }

  try {
    await corePool.query(
      `UPDATE tenants
       SET is_active = true
       WHERE slug = $1`,
      [tenant]
    );

    return res.json({ success: true });

  } catch (err) {
    console.error('Setup activate error:', err);
    return res.status(500).json({ success: false });
  }
});

module.exports = router;