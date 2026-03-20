'use strict';

const User = require('@tenant/models/user-admin.model');
const Role = require('@tenant/models/role.model');

exports.userList = async (req, res) => {

  try {

    const tenantUser = req.session?.tenantUser;

    if (!tenantUser?.tenant_id) {
      return res.status(403).send('Tenant Kontext fehlt');
    }

    const tenantId = tenantUser.tenant_id;

    const users = await User.getAllWithRoles(
      req.pgClient,
      tenantId
    );

    const roles = await Role.getPositions(
      req.pgClient,
      tenantId
    );

    res.render('admin-users', {
      layout: 'admin-layout',
      user: tenantUser,
      users,
      roles,
      message: req.session.message || null
    });

    delete req.session.message;

  } catch (err) {

    console.error('User list error:', err);

    res.status(500).send('Fehler beim Laden der Benutzer');

  }

};