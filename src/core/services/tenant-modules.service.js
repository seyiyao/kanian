'use strict';

const TenantModulesModel = {
  async getActiveModules(pgPool, tenantId) {
    const res = await pgPool.query(
      'SELECT module_key FROM tenant_modules WHERE tenant_id = $1 AND active = true',
      [tenantId]
    );
    return res.rows.map(r => r.module_key);
  },

  async setModules(pgPool, tenantId, selectedKeys, updatedBy) {
    const client = await pgPool.connect();
    try {
      await client.query('BEGIN');
      await client.query('DELETE FROM tenant_modules WHERE tenant_id = $1', [tenantId]);
      for (const key of selectedKeys) {
        await client.query(
          `INSERT INTO tenant_modules (tenant_id, module_key, active, updated_by)
           VALUES ($1, $2, true, $3)
           ON CONFLICT (tenant_id, module_key)
           DO UPDATE SET active = EXCLUDED.active, updated_by = EXCLUDED.updated_by`,
          [tenantId, key, updatedBy]
        );
      }
      await client.query('COMMIT');
      console.log(`✅ Module für Tenant ${tenantId} gespeichert:`, selectedKeys);
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },
};

module.exports = TenantModulesModel;
