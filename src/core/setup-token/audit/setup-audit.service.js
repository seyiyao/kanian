const corePool = require('@core/database/corePool');
const { logAction } = require('@infrastructure/audit/audit-client');
const { notifyAdmin } = require('../utils/notify-admin.util');

async function logSetupAccess({ token, ip, user = {}, valid = false, reason = '', pgClient = null, user_agent = '' }) {
  const logUser = user?.email ? user : { email: '[unauthenticated]' };

  try {
    let inviteData = null;
    if (token) {
      const res = await corePool.query('SELECT id, tenant FROM setup_invites WHERE token = $1 LIMIT 1', [token]);
      if (res.rows.length) inviteData = res.rows[0];
    }

    await corePool.query(`
      INSERT INTO setup_invite_logs (invite_id, token, tenant, email, ip_address, action, user_agent)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
    `, [
      inviteData?.id || null,
      token,
      inviteData?.tenant || '[unknown]',
      logUser.email,
      ip,
      valid ? 'TOKEN_VERWENDET' : 'TOKEN_ABGELEHNT',
      user_agent
    ]);

    await logAction({
      action: valid ? '🟢 Setup-Link geöffnet' : '🔴 Ungültiger Setup-Token',
      user: logUser,
      ip,
      url: '/setup',
      description: reason || (valid ? 'Gültiger Setup-Zugriff' : 'Token ungültig oder abgelehnt'),
      pgClient,
      metadata: {
        token: token?.slice(0, 8) + '…',
        valid
      }
    });

    if (!valid) {
      await notifyAdmin(
        '🚨 Missbrauchsversuch Setup-Link',
        `Ein ungültiger Setup-Zugriff wurde erkannt:<br><br><strong>Token</strong>: ${token?.slice(0, 8)}…<br><strong>IP</strong>: ${ip}`
      );
    }
  } catch (err) {
    console.error('❌ Fehler beim Schreiben in setup_invite_logs:', err.message);
  }
}

module.exports = { logSetupAccess };
