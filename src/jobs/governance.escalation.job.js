'use strict';

const { getAllTenants } = require('@core/tenants/tenant.service');
const tenantPoolFactory = require('@core/database/tenantPoolFactory');

const {
  escalateOpenGovernanceTickets
} = require('@tasks-services/ticket/ticket.escalation.service');

async function run() {

  const tenants = await getAllTenants();

  for (const t of tenants) {

    const pgClient = await tenantPoolFactory.getClient(t.id);

    try {

      await escalateOpenGovernanceTickets({
        pgClient,
        tenant_id: t.id,
        days: 7
      });

    } catch (err) {

      console.error('[ESCALATION JOB]', {
        tenant: t.id,
        message: err.message
      });

    } finally {
      pgClient.release();
    }

  }

}

module.exports = { run };