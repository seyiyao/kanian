'use strict';

/**
 * Security Event Logger
 * technische Security Ereignisse
 *
 * Isolation-konform:
 * - nutzt req.pgClient (Tenant Middleware)
 * - Shared öffnet keine DB
 */

async function logSecurityEvent(req, eventType, metadata = {}) {

  try {

    const client = req.pgClient;
    if (!client) return;

    const tenantId = req.tenant_id;
    if (!tenantId) return;

    const userId =
      req.session?.tenantUser?.id ||
      req.user?.id ||
      null;

    await client.query(
      `
      INSERT INTO security_events
      (
        tenant_id,
        user_id,
        event_type,
        ip_address,
        user_agent,
        metadata
      )
      VALUES ($1,$2,$3,$4,$5,$6)
      `,
      [
        tenantId,
        userId,
        eventType,
        req.ip || null,
        req.headers?.['user-agent'] || null,
        metadata
      ]
    );

  } catch (err) {

    console.error('[SecurityEvent]', err.message);

  }

}

module.exports = {
  logSecurityEvent
};