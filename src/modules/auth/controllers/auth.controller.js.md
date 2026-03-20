const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { connectToTenant, adminPool } = require('@tenant/tenant/tenants');
const { EventType } = require('@shared/logging/event-types');

const { audit } = require('@utils/audit.helper');
const { getEffectiveTenantSlug } = require('@utils/tenant.utils');
const { resolveTargetRole } = require('@utils/rbac/role-resolver');
const { flashErrorAndRedirect } = require('@utils/flash');
const deriveBegehungenRole = require('@utils/rbac/deriveBegehungenRole');
const { isSystemSuperadmin } = require('@utils/security.helper');

console.log('✅ auth.controller.js (tenant isolated) geladen...');

/* ─────────────────────────────────────────────
   📄 Login-Seite anzeigen
──────────────────────────────────────────── */
exports.showLoginForm = async (req, res, next) => {
  const slug = getEffectiveTenantSlug(req);
  let superadminSetupAllowed = false;

  if (slug) {
    try {
      const client = await connectToTenant(slug);
      const result = await client.query('SELECT COUNT(*) FROM users');
      const userCount = parseInt(result.rows[0].count, 10);
      superadminSetupAllowed = userCount === 0;
      client.release();

      if (superadminSetupAllowed && process.env.NODE_ENV !== 'production') {
        return res.redirect('/setup');
      }
    } catch (err) {
      return next(err);
    }
  }

  return res.render('login', {
    layout: 'layout',
    title: 'Login – Kanian',
    bodyClass: 'auth-page',
    user: null,
    csrfToken: req.csrfToken?.() || '',
    superadminSetupAllowed: Boolean(superadminSetupAllowed),
    tenantSlug: slug || null
  });
};

/* ─────────────────────────────────────────────
   🔐 LOGIN
──────────────────────────────────────────── */
exports.login = async (req, res, next) => {
  const { email, password } = req.body;
  const slug = req.body.tenant?.trim() || getEffectiveTenantSlug(req);

  if (!slug) {
    req.flash('error', '❌ Kein Mandant angegeben.');
    return res.redirect('/auth/login');
  }

  let client;
  let mandant_id;

  try {
    client = await connectToTenant(slug);

    const resTenant = await adminPool.query(
      'SELECT id FROM tenants WHERE slug = $1 LIMIT 1',
      [slug]
    );

    if (!resTenant.rowCount) {
      throw new Error(`Tenant "${slug}" nicht gefunden`);
    }

    mandant_id = resTenant.rows[0].id;

    const result = await client.query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );

    const user = result.rows[0];
    if (!user) {
      req.flash('error', '❌ E-Mail oder Passwort falsch.');
      return res.redirect('/auth/login');
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      req.flash('error', '❌ E-Mail oder Passwort falsch.');
      return res.redirect('/auth/login');
    }

    /* 🔐 EINZIGE SESSION */
    req.session.tenantUser = {
      id: user.id,
      email: user.email,
      name: user.name,
      tenant_id: mandant_id,
      tenant_slug: slug,
      role_id: user.role_id,
      role: null,
      permissions: [],
      must_change_pw: user.must_change_pw,
      last_pw_change: user.last_pw_change,
      twofa_verified: !!user.twofa_verified,
      targetRole: null,
      begehungen: null,
      is_global_role: false
    };

    /* 🔐 2FA */
    if (
      isSystemSuperadmin(req.session.tenantUser) &&
      user.twofa_secret &&
      !user.twofa_verified
    ) {
      req.session.pendingUser = {
        id: user.id,
        email: user.email,
        name: user.name
      };
      return res.redirect('/auth/2fa');
    }

    /* 🔐 Passwort-Verfall */
    const lastChange = user.last_pw_change
      ? new Date(user.last_pw_change)
      : null;

    const diffDays = lastChange
      ? Math.floor((Date.now() - lastChange.getTime()) / 86400000)
      : Infinity;

    if (user.must_change_pw || diffDays >= 120) {
      return flashErrorAndRedirect(
        req,
        res,
        '⛔ Passwort veraltet. Bitte ändern.',
        '/force-password'
      );
    }

    /* 🔑 Permissions */
    const permissionsRes = await client.query(`
      SELECT DISTINCT p.key
      FROM users u
      JOIN role_permissions rp ON rp.role_id = u.role_id
      JOIN permissions p ON p.id = rp.permission_id
      WHERE u.id = $1 AND p.deleted_at IS NULL
      UNION
      SELECT DISTINCT p.key
      FROM permissions p
      JOIN user_permissions up ON up.permission_id = p.id
      WHERE up.user_id = $1 AND p.deleted_at IS NULL
    `, [user.id]);

    req.session.tenantUser.permissions =
      permissionsRes.rows.map(r => r.key);

    /* 🔎 Rolle */
    const roleRes = await client.query(`
      SELECT r.id, r.name, r.is_global
      FROM roles r
      JOIN users u ON u.role_id = r.id
      WHERE u.id = $1
      LIMIT 1
    `, [user.id]);

    req.session.tenantUser.role = roleRes.rows[0] || null;
    req.session.tenantUser.is_global_role =
      roleRes.rows[0]?.is_global || false;

    /* 🎯 Zielrolle */
    const roleName = req.session.tenantUser.role?.name || '';
    let targetRole = 'employee';

    if (roleName === 'QMB') targetRole = 'qm';
    else if (roleName === 'Hygienebeauftragte') targetRole = 'expert';
    else if (['tenant_admin', 'Admin'].includes(roleName)) targetRole = 'admin';
    else if (roleName === 'standard') targetRole = 'employee';

    req.session.tenantUser.targetRole = targetRole;
    req.session.tenantUser.begehungen =
      deriveBegehungenRole(req.session.tenantUser);

    if (
      !req.session.tenantUser.permissions.length &&
      ['employee', 'lead', 'management'].includes(targetRole)
    ) {
      return res.redirect('/onboarding');
    }

    return req.session.save(err => {
      if (err) return next(err);

      if (
        isSystemSuperadmin(req.session.tenantUser) ||
        targetRole === 'admin'
      ) {
        return res.redirect('/admin');
      }

      return res.redirect('/dashboard');
    });

  } catch (error) {
    console.error('❌ [login] Fehler:', error.message);
    return res.redirect('/auth/login');
  } finally {
    client?.release();
  }
};

/* ─────────────────────────────────────────────
   🔐 FORCE PASSWORD CHANGE
──────────────────────────────────────────── */
exports.forcePasswordChange = async (req, res) => {
  const { password } = req.body;
  const userId = req.session.tenantUser?.id;
  const slug = req.session.tenantUser?.tenant_slug;

  if (!userId || !slug) {
    return res.redirect('/auth/login');
  }

  const client = await connectToTenant(slug);

  try {
    const userRes = await client.query(
      'SELECT * FROM users WHERE id = $1',
      [userId]
    );

    const user = userRes.rows[0];
    if (!user) {
      return flashErrorAndRedirect(req, res, '❌ Benutzer nicht gefunden.', '/');
    }

    const match = await bcrypt.compare(password, user.password);
    if (match) {
      return flashErrorAndRedirect(
        req, res,
        '❌ Passwort bereits verwendet.',
        '/force-password'
      );
    }

    const newHash = await bcrypt.hash(password, 10);

    await client.query(`
      UPDATE users
      SET password = $1,
          must_change_pw = false,
          last_pw_change = NOW()
      WHERE id = $2
    `, [newHash, userId]);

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
    return flashErrorAndRedirect(
      req, res,
      '❌ Fehler beim Speichern.',
      '/force-password'
    );
  } finally {
    client.release();
  }
};

/* ─────────────────────────────────────────────
   🚪 LOGOUT
──────────────────────────────────────────── */
exports.logout = async (req, res) => {
  const user = req.session?.tenantUser;
  if (!user) return res.redirect('/auth/login');

  try {
    await audit(
      user.id,
      user.tenant_id,
      user.tenant_slug,
      'LOGOUT',
      `🚪 Logout (${user.tenant_slug})`,
      {
        event_type: EventType.LOGOUT,
        ip: req.headers['x-forwarded-for'] || req.ip,
        metadata: {
          email: user.email,
          name: user.name,
          user_agent: req.headers['user-agent']
        }
      },
      req.originalUrl
    );

    await new Promise(resolve => req.session.destroy(resolve));

    res.clearCookie('tenant.sid', {
      path: '/',
      domain: '.localhost'
    });

    return res.redirect('/auth/login');

  } catch (err) {
    return res.redirect('/auth/login');
  }
};