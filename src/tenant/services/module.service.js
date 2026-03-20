'use strict';

const TenantModulesModel = require('../models/tenantModules.model');
const moduleRegistry = require('../tenantModules/module-registry');
const { audit } = require('@utils/audit/audit.helper');
const { EventType } = require('@shared/logging/event-types');

/**
 * 💡 module.service.js
 * High-Level-Logik für Tenant-Module:
 *  - Laden aktiver Module
 *  - Setzen/Aktivieren/Deaktivieren
 *  - Audit-Tracking
 */

const ModuleService = {
  /**
   * 🔍 Liefert alle aktiven Module für einen Tenant
   */
  async getActiveModules(pgClient, tenantId) {
    const res = await pgClient.query(
      'SELECT module_key FROM tenant_modules WHERE tenant_id=$1 AND active=true',
      [tenantId]
    );
    const activeKeys = res.rows.map(r => r.module_key);

    // Fallback: Wenn kein Eintrag vorhanden → Default-Module aktivieren
    if (activeKeys.length === 0) {
      return Object.values(moduleRegistry).filter(m => m.defaultActive);
    }

    return Object.values(moduleRegistry).filter(m => activeKeys.includes(m.key));
  },

  /**
   * ⚙️ Aktiviert oder deaktiviert mehrere Module für einen Tenant
   */
  async setModulesForTenant(pgClient, tenantId, moduleKeys, updatedBy) {
    const validKeys = Object.values(moduleRegistry).map(m => m.key);
    const uniqueKeys = [...new Set(moduleKeys.filter(k => validKeys.includes(k)))];

    await pgClient.query('BEGIN');
    try {
      // Alles deaktivieren
      await pgClient.query(
        `UPDATE tenant_modules
            SET active=false, deactivated_at=NOW(), updated_by=$2
          WHERE tenant_id=$1`,
        [tenantId, updatedBy]
      );

      // Aktivieren der gewünschten
      for (const key of uniqueKeys) {
        await TenantModulesModel.setActive(pgClient, tenantId, key, true, updatedBy);
      }

      await audit(
        updatedBy,
        tenantId,
        null,
        'MODULE_MATRIX_UPDATE',
        `Module für Tenant aktualisiert: ${uniqueKeys.join(', ')}`,
        { event_type: EventType.MODULE_CHANGE },
        '/admin/modules'
      );

      await pgClient.query('COMMIT');
      return true;
    } catch (err) {
      await pgClient.query('ROLLBACK');
      console.error('❌ Fehler in setModulesForTenant:', err.message);
      throw err;
    }
  },
};

module.exports = ModuleService;
