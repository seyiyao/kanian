'use strict';

const { logAudit } = require('@infrastructure/audit/audit-client');
const { EventType } = require('@shared/logging/event-types');

exports.adminDashboard = async (req, res) => {

  try {

    // ⚠️ wichtig: DB Context initialisieren
    const client = req.pgClient;

    const user = req.session?.tenantUser;

    const tenantId =
      user?.tenant_id || req.mandant_id;

    const tenantSlug =
      user?.tenant_slug;

    if (!tenantId) {

      console.warn('[AdminDashboard] Tenant fehlt.');

      return res.status(403).render('error', {
        title: 'Fehler',
        errorMessage: 'Kein Mandant gesetzt.',
        errorCode: 403
      });

    }

    await logAudit({
      user,
      tenant_id: tenantId,
      tenantSlug,
      action: 'ADMIN_ENTRY',
      event_type: EventType.VIEW,
      module: 'Admin',
      ip: req.ip,
      url: req.originalUrl,
      description: 'redirect_to_users'
    });

    return res.redirect('/admin/users');

  }

  catch (err) {

    console.error('[AdminDashboard]', err);

    res.status(500).send(
      'Fehler beim Laden der Admin-Seite'
    );

  }

};