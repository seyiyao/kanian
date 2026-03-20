'use strict';

const Permission = require('@tenant/models/permission.model');
const { isUUID } = require('@utils/type.utils');

/**
 * 🔐 System Permission Registry (Read-Only)
 *
 * Enterprise RBAC:
 * Roles → Permissions
 *
 * Diese Seite zeigt nur die Registry aller definierten
 * Permission Keys im System.
 */
exports.permissionAdminView = async (req, res) => {

  try {

    const pgClient = req.pgClient;

    const tenantId =
      req.session?.tenantUser?.tenant_id ||
      req.mandant_id;

    const safeTenantId =
      isUUID(tenantId) ? tenantId : null;

    // aktive System-Permissions laden
    const permissions = await Permission.getAllByTenant(
      pgClient,
      safeTenantId,
      false
    );

    return res.render('admin-permissions', {
      layout: 'admin-layout',
      title: 'System Permission Registry',
      permissions,
      user: req.session.tenantUser
    });

  } catch (err) {

    console.error('❌ Fehler bei permissionAdminView:', err);

    return res.status(500).render('error', {
      title: 'Fehler',
      errorMessage: 'Systemberechtigungen konnten nicht geladen werden.',
      errorCode: 500
    });

  }

};