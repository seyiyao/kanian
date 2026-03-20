'use strict';

const { Pool } = require('pg');
const pool = new Pool({ connectionString: process.env.CORE_DB });
const allModules = require('../../../../config/modules.config');
const TenantModulesService = require('../../services/tenant-modules.service');

exports.listModulesForTenant = async (req, res) => {
  try {
    const tenantId = req.params.tenantId;
    if (!tenantId) {
      req.flash('error', 'Tenant-ID fehlt.');
      return res.redirect('/core/admin/tenants');
    }

    const activeModules = await TenantModulesService.getActiveModules(pool, tenantId);
    const modules = allModules.map(m => ({
      ...m,
      active: activeModules.includes(m.key),
    }));

    res.render('core/admin/views/tenant-modules', {
      layout: 'core/admin/views/core-layout',
      title: '🔧 Module verwalten',
      tenantId,
      modules,
      csrfToken: req.csrfToken?.() || ''
    });
  } catch (err) {
    console.error('❌ [listModulesForTenant] Fehler:', err);
    res.status(500).render('error', {
      layout: 'core-layout',
      title: 'Fehler',
      errorCode: 500,
      errorTitle: 'Fehler beim Laden der Module',
      errorMessage: err.message
    });
  }
};

exports.updateModulesForTenant = async (req, res) => {
  try {
    const tenantId = req.params.tenantId;
    const selected = Array.isArray(req.body.modules)
      ? req.body.modules
      : [req.body.modules].filter(Boolean);

    const userId = req.session?.coreUser?.id || null;

    await TenantModulesService.setModules(pool, tenantId, selected, userId);
    req.flash('success', 'Modulkonfiguration erfolgreich gespeichert.');
    res.redirect(`/core/admin/tenants/${tenantId}/modules`);
  } catch (err) {
    console.error('❌ [updateModulesForTenant] Fehler:', err);
    req.flash('error', 'Fehler beim Speichern der Modulkonfiguration.');
    res.redirect(`/core/admin/tenants/${req.params.tenantId}/modules`);
  }
};
