'use strict';

const TenantModulesModel = require('../../../models/tenantModules.model');
const ModuleService = require('../../../services/module.service');

const corePool = require('@core/database/corePool');

const moduleRegistry = require('../../../tenantModules/module-registry');

/* ─────────────────────────────────────────────
   📊 Modulmatrix anzeigen
──────────────────────────────────────────── */

exports.moduleMatrix = async (req, res) => {

  try {

    const tenantsRes = await corePool.query(
      'SELECT id, name FROM tenants ORDER BY name ASC'
    );

    const tenants = tenantsRes.rows;

    const matrix = [];

    for (const tenant of tenants) {

      const tenantModules =
        await TenantModulesModel.getByTenant(tenant.id);

      const map = {};

      for (const mod of Object.values(moduleRegistry)) {

        const found =
          tenantModules.find(m => m.module_key === mod.key);

        map[mod.key] =
          !!(found?.active || mod.defaultActive);

      }

      matrix.push({
        tenant,
        modules: map
      });

    }

    res.render('core-module-matrix', {
      layout: 'core-layout',
      title: '🧩 Modulverwaltung',
      tenants,
      moduleRegistry,
      matrix
    });

  } catch (err) {

    console.error('❌ Fehler in moduleMatrix:', err);

    res.status(500).render('error', {
      layout: 'core-layout',
      title: 'Fehler',
      errorMessage: 'Fehler beim Laden der Modulmatrix.'
    });

  }

};


/* ─────────────────────────────────────────────
   💾 Module speichern
──────────────────────────────────────────── */

exports.updateTenantModules = async (req, res) => {

  const { tenantId, activeModules } = req.body;

  const modules =
    Array.isArray(activeModules)
      ? activeModules
      : [];

  let client;

  try {

    client = await corePool.connect();

    await ModuleService.setModulesForTenant(
      client,
      tenantId,
      modules,
      req.session.coreUser?.id
    );

    req.flash('success', '✅ Modulkonfiguration gespeichert');

    res.redirect('/core/admin/modules');

  } catch (err) {

    console.error('❌ Fehler beim Update der Tenant-Module:', err);

    req.flash('error', '❌ Fehler beim Speichern der Modulkonfiguration');

    res.redirect('/core/admin/modules');

  } finally {

    if (client) client.release();

  }

};