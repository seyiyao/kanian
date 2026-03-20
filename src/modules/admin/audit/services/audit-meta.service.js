'use strict';

const {
  getAvailableYears,
  getAvailableActions
} = require('@infrastructure/audit/audit-read.service');

exports.getAvailableYears = async (req, res) => {

  try {

    const user = req.session?.tenantUser;

    const years = await getAvailableYears({
      tenant_id: user?.tenant_id,
      tenant_slug: user?.tenantSlug
    });

    res.json({ years });

  } catch (err) {

    console.error('[Audit] Years error:', err);

    res.status(500).json({
      error: 'Fehler beim Laden der Jahre.'
    });

  }

};

exports.getAvailableActions = async (req, res) => {

  try {

    const user = req.session?.tenantUser;

    const actions = await getAvailableActions({
      tenant_id: user?.tenant_id,
      tenant_slug: user?.tenantSlug
    });

    res.json({ actions });

  } catch (err) {

    console.error('[Audit] Actions error:', err);

    res.status(500).json({
      error: 'Fehler beim Laden der Aktionen.'
    });

  }

};