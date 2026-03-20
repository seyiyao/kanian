// utils/debug-roles.js

module.exports = async function debugRolesContext(req, res, pgClient, UserModel) {
  const sessionUser = req.session?.user;
  const tenantSlug = req.tenantSlug;

  console.log('\n🧪 [DEBUG MODE] Rollenübersicht Debug aktiv');
  console.log('🔑 Session User:', sessionUser);
  console.log('🛰️ Tenant-Slug:', tenantSlug);

  if (!sessionUser || typeof sessionUser.tenant_id !== 'number') {
    return res.status(400).render('error', {
      title: 'Ungültige Session',
      errorMessage: 'Kein gültiger Benutzer oder Tenant erkannt (Debug).',
      errorCode: 400
    });
  }

  try {
    const users = await UserModel.getAll(pgClient, sessionUser.tenant_id);
    console.log(`✅ Benutzer geladen (${users.length}) für tenant_id = ${sessionUser.tenant_id}`);
    console.log('🧾 Benutzer:', users);

    return res.render('admin-roles', {
      layout: 'admin-layout',
      rolesActive: [],
      rolesDeleted: [],
      users,
      message: {
        type: 'info',
        text: 'DEBUG MODE: Benutzer ohne Rollen geladen. Rollen wurden übersprungen.'
      }
    });
  } catch (err) {
    console.error('❌ [DEBUG] Fehler beim Laden von Benutzern:', err);
    return res.status(500).render('error', {
      title: 'Fehler im Debug-Modus',
      errorMessage: 'Fehler beim Debug-User-Laden.',
      errorCode: 500
    });
  }
};
