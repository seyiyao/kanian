const bcrypt = require('bcrypt');
const { flashErrorAndRedirect } = require('@utils/flash');
const deriveBegehungenRole = require('@utils/rbac/deriveBegehungenRole');

async function forcePasswordChangeService(req, res) {

  const { password } = req.body;

  const userId = req.session?.tenantUser?.id;
  const client = req.pgClient;

  if (!userId || !client) {
    return res.redirect('/auth/login');
  }

  try {

    const userRes = await client.query(
      'SELECT * FROM users WHERE id = $1',
      [userId]
    );

    const user = userRes.rows[0];

    if (!user) {
      return flashErrorAndRedirect(
        req,
        res,
        '❌ Benutzer nicht gefunden.',
        '/'
      );
    }

    const match = await bcrypt.compare(password, user.password);

    if (match) {
      return flashErrorAndRedirect(
        req,
        res,
        '❌ Passwort bereits verwendet.',
        '/force-password'
      );
    }

    const newHash = await bcrypt.hash(password, 10);

    await client.query(
      `
      UPDATE users
      SET password = $1,
          must_change_pw = false,
          last_pw_change = NOW()
      WHERE id = $2
      `,
      [newHash, userId]
    );

    req.session.tenantUser.must_change_pw = false;
    req.session.tenantUser.last_pw_change = new Date();

    const roleName = req.session.tenantUser.role?.name || '';
    let targetRole = 'employee';

    if (roleName === 'QMB') targetRole = 'qm';
    else if (roleName === 'Hygienebeauftragte') targetRole = 'expert';
    else if (['tenant_admin', 'Admin'].includes(roleName)) targetRole = 'admin';

    req.session.tenantUser.targetRole = targetRole;

    req.session.tenantUser.begehungen =
      deriveBegehungenRole(req.session.tenantUser);

    return targetRole === 'admin'
      ? res.redirect('/admin')
      : res.redirect('/dashboard');

  } catch (error) {

    console.error('❌ [forcePasswordChange] Fehler:', error.message);

    return flashErrorAndRedirect(
      req,
      res,
      '❌ Fehler beim Speichern.',
      '/force-password'
    );

  }

}

module.exports = { forcePasswordChangeService };