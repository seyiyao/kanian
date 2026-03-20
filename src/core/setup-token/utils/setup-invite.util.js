// 📁 src/core/admin/setup-token/utils/setup-invite.util.js
const crypto = require('crypto');
const corePool = require('@core/database/corePool'); // ✅ zentrale Core-DB nutzen

/**
 * 🎟️ Gültiges Setup-Invite anhand eines Tokens abrufen
 */
async function getValidInvite(token) {
  const res = await corePool.query(`
    SELECT * FROM setup_invites
    WHERE token = $1 AND used = false AND expires_at > NOW()
  `, [token]);
  return res.rows[0] || null;
}

/**
 * ✅ Invite als verwendet markieren – inkrementiert used_count
 */
async function markInviteUsed(inviteId) {
  await corePool.query(`
    UPDATE setup_invites
    SET used_count = used_count + 1,
        used = (used_count + 1) >= max_registrations
    WHERE id = $1
  `, [inviteId]);
}


/**
 * ➕ Invite erzeugen (mit optionaler Gültigkeit in Stunden)
 */
async function createInvite(tenant, validHours = 24, maxRegistrations = 1) {
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + validHours * 60 * 60 * 1000);

  await corePool.query(
    `INSERT INTO setup_invites (tenant, token, expires_at, max_registrations) 
     VALUES ($1, $2, $3, $4)`,
    [tenant, token, expiresAt, maxRegistrations]
  );

  return { token };
}

/**
 * 🧹 Alle abgelaufenen oder verwendeten Invites entfernen
 */
async function cleanupInvites() {
  const res = await corePool.query(`
    DELETE FROM setup_invites
    WHERE used = true OR expires_at < NOW()
  `);
  return res.rowCount;
}

/**
 * 📋 Alle Invites abrufen (z. B. für Token Center)
 */
async function getAllInvites() {
  const res = await corePool.query(`
    SELECT * FROM setup_invites
    ORDER BY created_at DESC
  `);
  return res.rows;
}

/**
 * ❌ Invite manuell widerrufen
 */
async function revokeInvite(id) {
  await corePool.query(`
    UPDATE setup_invites SET used = true WHERE id = $1
  `, [id]);
}

module.exports = {
  getValidInvite,
  markInviteUsed,
  createInvite,
  cleanupInvites,
  getAllInvites,
  revokeInvite
};
