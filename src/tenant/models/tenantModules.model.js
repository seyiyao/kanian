'use strict';

const corePool = require('@core/database/corePool');

/**
 * 💾 tenantModules.model.js
 * Zugriff auf tenant_modules (Core-Datenbank)
 */

const TenantModulesModel = {

  async getByTenant(tenantId) {

    const res = await corePool.query(
      `
      SELECT module_key,
             active,
             activated_at,
             deactivated_at
      FROM tenant_modules
      WHERE tenant_id = $1
      ORDER BY module_key ASC
      `,
      [tenantId]
    );

    return res.rows;

  },


  async setActive(pgClient, tenantId, moduleKey, active, updatedBy) {

    return pgClient.query(
      `
      INSERT INTO tenant_modules
        (tenant_id, module_key, active, updated_by)

      VALUES ($1, $2, $3, $4)

      ON CONFLICT (tenant_id, module_key)

      DO UPDATE
      SET active = EXCLUDED.active,
          updated_by = EXCLUDED.updated_by,

          activated_at =
            CASE
              WHEN EXCLUDED.active
              THEN NOW()
              ELSE tenant_modules.activated_at
            END,

          deactivated_at =
            CASE
              WHEN EXCLUDED.active
              THEN NULL
              ELSE NOW()
            END

      RETURNING *;
      `,
      [tenantId, moduleKey, active, updatedBy]
    );

  },


  async deleteForTenant(pgClient, tenantId) {

    return pgClient.query(
      'DELETE FROM tenant_modules WHERE tenant_id = $1',
      [tenantId]
    );

  }

};

module.exports = TenantModulesModel;