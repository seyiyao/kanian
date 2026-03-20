const {
  getAllInvites,
  createInvite,
  revokeInvite,
  cleanupInvites
} = require('../utils/setup-invite.util');
const { logAudit } = require('@infrastructure/audit/audit-client');
const corePool = require('@core/database/corePool');

/**
 * 📄 Übersicht anzeigen (Tokens + Logs)
 */
exports.showTokenCenter = async (req, res) => {
  try {
    const sessionUser = req.session?.user;

    // 1️⃣ Aktive Tokens laden
    const invites = await getAllInvites();

    // 2️⃣ Token-Verlauf (Logs)
    const inviteLogsRes = await corePool.query(`
      SELECT l.*, i.token, i.tenant
      FROM setup_invite_logs l
      LEFT JOIN setup_invites i ON i.id = l.invite_id
      ORDER BY l.created_at DESC
    `);
    const inviteLogs = inviteLogsRes.rows;

    // 3️⃣ Subdomain-URL-Builder
    const baseUrlFor = (tenant) => {
      const base = process.env.BASE_URL || 'http://localhost:3000';
      return base.includes('{tenant}') ? base.replace('{tenant}', tenant) : base;
    };

    // 4️⃣ Audit-Log
    await logAudit({
      user: sessionUser,
      tenantSlug: sessionUser?.tenantSlug || null,
      action: '📄 Setup-Token Übersicht geladen',
      module: 'Setup-Tokens',
      ip: req.ip,
      url: req.originalUrl,
      description: `Anzahl aktive Tokens: ${invites.length}, Logs: ${inviteLogs.length}`
    });

    // 5️⃣ Rendern (Core-Admin View)
    res.render('setup-token-center', {
      layout: 'core-layout',
      title: 'Setup Token Center – Kanian',
      invites,
      inviteLogs,
      baseUrlFor,
      success: req.flash('success'),
      error: req.flash('error'),
      csrfToken: req.csrfToken()
    });
  } catch (err) {
    console.error('❌ Fehler beim Laden der Setup-Tokens:', err);
    req.flash('error', 'Fehler beim Laden der Token-Übersicht.');
    res.redirect('/core-admin');
  }
};

/**
 * ➕ Neues Token generieren
 */
exports.createToken = async (req, res) => {
  const tenant = req.body.tenant || 'demo';
  try {
    const validHours = parseInt(req.body.validHours || '24', 10);
    const maxRegistrations = parseInt(req.body.maxRegistrations || '1', 10);

    const { token } = await createInvite(tenant, validHours, maxRegistrations);

    req.flash('success', `Neues Token für ${tenant} erstellt.`);

    await logAudit({
      user: req.session.tenantUser,
      tenantSlug: tenant,
      action: '🔐 Neues Setup-Token erstellt',
      module: 'Setup-Tokens',
      ip: req.ip,
      url: req.originalUrl,
      metadata: { tenant, token, validHours, maxRegistrations }
    });
  } catch (err) {
    console.error('❌ Token-Erstellung fehlgeschlagen:', err);
    req.flash('error', 'Fehler beim Erstellen des Tokens.');
  }
  res.redirect('/core-admin/setup-tokens');
};

/**
 * 🚫 Token deaktivieren
 */
exports.revokeToken = async (req, res) => {
  const id = req.params.id;
  try {
    await revokeInvite(id);
    req.flash('success', 'Token wurde deaktiviert.');

    await logAudit({
      user: req.session.tenantUser,
      action: '🛑 Setup-Token deaktiviert',
      module: 'Setup-Tokens',
      ip: req.ip,
      url: req.originalUrl,
      metadata: { tokenId: id }
    });
  } catch (err) {
    console.error('❌ Token-Revoke fehlgeschlagen:', err);
    req.flash('error', 'Fehler beim Deaktivieren des Tokens.');
  }
  res.redirect('/core-admin/setup-tokens');
};

/**
 * 🧹 Aufräumen abgelaufener/verbrauchter Tokens
 */
exports.cleanupTokens = async (req, res) => {
  try {
    const count = await cleanupInvites();
    req.flash('success', `${count} alte Tokens wurden entfernt.`);

    await logAudit({
      user: req.session.tenantUser,
      action: '🧹 Setup-Token Cleanup durchgeführt',
      module: 'Setup-Tokens',
      ip: req.ip,
      url: req.originalUrl,
      metadata: { removed: count }
    });
  } catch (err) {
    console.error('❌ Fehler beim Token-Cleanup:', err);
    req.flash('error', 'Fehler beim Entfernen der alten Tokens.');
  }
  res.redirect('/core-admin/setup-tokens');
};
