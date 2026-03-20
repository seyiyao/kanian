const Team = require('@tenant/models/team.model');
const User = require('@tenant/models/user-admin.model');

module.exports = async (req, res) => {
  console.debug('[TICKET][NEW][CTRL] enter');

  // 🔑 ZENTRAL: Acting User auflösen (Session ODER Tenant)
  const actingUser = req.session?.tenantUser;
  
  if (!actingUser) {
    console.warn('[TICKET][NEW][CTRL] no acting user');
    req.flash('error', '⚠️ Sitzung abgelaufen.');
    return res.redirect('/auth/login');
  }

  try {
    console.debug('[TICKET][NEW][CTRL] loading teams & users', {
      tenant_id: req.tenant_id,
      user_id: actingUser.id,
      email: actingUser.email
    });

    const teams = await Team.getAllByTenant(req.pgClient, req.tenant_id);
    const users = await User.getAll(req.pgClient, req.tenant_id);

    console.debug('[TICKET][NEW][CTRL] render form', {
      teams: teams.length,
      users: users.length
    });

    return res.render('pages/forms/tasks-new', {
      layout: 'layout',
      title: 'Neues Ticket erstellen',
      user: actingUser,
      teams,
      users,
      csrfToken: req.csrfToken(),
      success: req.flash('success'),
      error: req.flash('error')
    });
  } catch (err) {
    console.error('[TICKET][NEW][CTRL] ERROR', err);
    req.flash('error', '❌ Formular konnte nicht geladen werden.');
    return res.redirect('/tasks/');
  }
};
