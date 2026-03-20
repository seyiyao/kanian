'use strict';

const User = require('@tenant/models/user-admin.model');
const Role = require('@tenant/models/role.model');

const audit = require('@utils/audit/audit.helper');
const ACTIONS = require('@utils/audit/audit.actions');

exports.getRoleDrawer = async (req, res) => {

  const { id } = req.params;

  try {

    const tenantUser = req.session?.tenantUser;

    if (!tenantUser?.tenant_id) {
      return res.status(403).send('Tenant Kontext fehlt');
    }

    const tenantId = tenantUser.tenant_id;
    const tenantSlug = tenantUser.tenant_slug;

    const target = await User.findActiveByIdAndTenant(
      req.pgClient,
      id,
      tenantId
    );

    if (!target) {
      return res.status(404).send('Benutzer nicht gefunden.');
    }

    // 🔒 Nur Positionsrollen laden
    const roles = await Role.getPositions(
      req.pgClient,
      tenantId
    );

    // 🔐 Audit
    await audit(
      tenantUser,
      tenantId,
      tenantSlug,
      ACTIONS.CASE_UPDATE.key,
      `Role drawer geöffnet für Benutzer ${target.email}`,
      {
        event_type: ACTIONS.CASE_UPDATE.category,
        entity: 'user',
        entity_id: target.id,
        metadata: {
          action: 'role_drawer_open'
        },
        ip: req.ip
      },
      req.originalUrl,
      'AdminUsers'
    );

    return res.render(
      'partials/user-role-drawer',
      {
        layout: false,
        target,
        roles,
        currentRoleId: target.role_id,
        csrfToken: req.csrfToken()
      }
    );

  } catch (err) {

    console.error('Drawer load error:', err);

    return res.status(500).send('Fehler beim Laden des Role Drawers');

  }

};