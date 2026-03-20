'use strict';

const User = require('@tenant/models/user-admin.model');
const Role = require('@tenant/models/role.model');
const audit = require('@utils/audit/audit.helper');
const { resolveTargetRole } = require('@utils/rbac/role-resolver');

exports.changeRole = async (req, res) => {

  const { user_id, new_role } = req.body;

  try {

    const tenantUser = req.session?.tenantUser;

    if (!tenantUser?.tenant_id) {
      throw new Error('Tenant Kontext fehlt');
    }

    if (user_id === tenantUser.id) {

      req.session.message = {
        type: 'error',
        text: '❌ Eigene Rolle kann nicht geändert werden.'
      };

      return req.session.save(() => res.redirect('/admin/users'));

    }

    // Rolle laden
    const role = await Role.getById(
      req.pgClient,
      new_role
    );

    if (!role) {
      throw new Error('ROLE_NOT_FOUND');
    }

    // 🔒 Nur Positionsrollen erlaubt
    if (role.is_global === true) {
      throw new Error('Systemrollen dürfen nicht direkt zugewiesen werden');
    }

    // System Role bestimmen
    const systemRole = resolveTargetRole(role.name);

    // Rolle setzen
    await User.setRole(
      req.pgClient,
      user_id,
      new_role,
      systemRole
    );

    await audit(
      tenantUser,
      tenantUser.tenant_id,
      tenantUser.tenant_slug,
      'USER_ROLE_CHANGED',
      `Position geändert → ${role.name}`,
      {
        event_type: 'USER_ADMIN',
        ip: req.ip,
        metadata: {
          target_user: user_id,
          role: role.name,
          system_role: systemRole
        }
      },
      req.originalUrl,
      'AdminUsers'
    );

    req.session.message = {
      type: 'success',
      text: 'Position erfolgreich geändert'
    };

  } catch (err) {

    console.error('Role change error:', err);

    req.session.message = {
      type: 'error',
      text: 'Fehler beim Positionswechsel'
    };

  }

  req.session.save(() => res.redirect('/admin/users'));

};