'use strict';

const { connectToTenant, getAllTenants } = require('./tenants');

/**
 * Liefert einen verbundenen PostgreSQL-Client fuer einen Mandanten
 * @param {string} slug - Tenant-Slug (z.B. 'pflege-a')
 * @returns {Promise<Client>} Verbundener pg.Client
 */
async function getPgClientForTenant(slug) {
  return connectToTenant(slug);
}

module.exports = {
  getPgClientForTenant,
  getAllTenants
};