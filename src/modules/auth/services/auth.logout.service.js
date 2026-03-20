const { audit } = require('@utils/audit/audit.helper');
const { EventType } = require('@shared/logging/event-types');

async function logoutService(req, res) {

  const user = req.session?.tenantUser;

  if (!user) return res.redirect('/auth/login');

  try {

    await audit(
      user, // ✅ GANZES USER OBJEKT
      user.tenant_id,
      user.tenantSlug,
      'LOGOUT',
      `User logout (${user.email})`,
      {
        event_type: EventType.LOGOUT,
        ip: req.headers['x-forwarded-for'] || req.ip,
        metadata: {
          email: user.email,
          name: user.name,
          user_agent: req.headers['user-agent']
        }
      },
      req.originalUrl,
      'Auth'
    );

    await new Promise(resolve => req.session.destroy(resolve));

    res.clearCookie('tenant.sid', {
      path: '/',
      domain:
        process.env.NODE_ENV === 'production'
          ? process.env.COOKIE_DOMAIN
          : undefined
    });

    return res.redirect('/auth/login');

  } catch (err) {

    console.error('Logout audit error:', err);
    return res.redirect('/auth/login');

  }
}

module.exports = { logoutService };