'use strict';

/**
 * 🔐 KANIAN ENTERPRISE AUDIT SERVICE
 *
 * Eigenschaften:
 * - Append-only
 * - Tenant-isoliert
 * - Hash-Chain
 * - Fail-safe
 * - Policy-konform
 */

const crypto = require('crypto');
const corePool = require('../../core/database/corePool');

/* -------------------------------------------------- */
/* 🔑 HASH */
/* -------------------------------------------------- */

function sha256(data) {
  return crypto.createHash('sha256').update(data).digest('hex');
}

/* -------------------------------------------------- */
/* 🔗 LETZTEN HASH HOLEN */
/* -------------------------------------------------- */

async function getPreviousHash(tenant_id) {

  const res = await corePool.query(`
    SELECT hash
    FROM audit_log
    WHERE tenant_id = $1
    ORDER BY timestamp DESC
    LIMIT 1
  `, [tenant_id]);

  return res.rows[0]?.hash || null;
}

/* -------------------------------------------------- */
/* 🧾 AUDIT LOG */
/* -------------------------------------------------- */

async function logAudit({
  user = {},
  tenant_id,
  tenantSlug,
  action,
  description = '',
  event_type,
  module = null,
  ip = null,
  url = null,
  metadata = {},
  before_state = null,
  after_state = null
}) {

  try {

    /* -------------------------------------------------- */
    /* VALIDATION */
    /* -------------------------------------------------- */

    if (!tenant_id) {
      throw new Error('Audit: tenant_id fehlt');
    }

    if (!tenantSlug) {
      throw new Error('Audit: tenantSlug fehlt');
    }

    if (!action) {
      throw new Error('Audit: action fehlt');
    }

    if (!event_type) {
      throw new Error('Audit: event_type fehlt');
    }

    /* -------------------------------------------------- */
    /* ENTITY */
    /* -------------------------------------------------- */

    const entity = metadata?.entity || null;

    const entity_id =
      metadata?.entity_id ||
      metadata?.ticket_id ||
      metadata?.template_id ||
      metadata?.question_id ||
      null;

    const details = { ...metadata };

    delete details.entity;
    delete details.entity_id;
    delete details.ticket_id;
    delete details.template_id;
    delete details.question_id;

    /* -------------------------------------------------- */
    /* HASH CHAIN */
    /* -------------------------------------------------- */

    const previous_hash = await getPreviousHash(tenant_id);

    const payload = JSON.stringify({
      tenant_id,
      tenantSlug,
      entity,
      entity_id,
      action,
      description,
      event_type,
      user_id: user?.id || null,
      module,
      ip,
      url,
      before_state,
      after_state,
      details,
      previous_hash
    });

    const hash = sha256(payload);

    /* -------------------------------------------------- */
    /* INSERT */
/* -------------------------------------------------- */

await corePool.query(
`
INSERT INTO audit_log (
  id,
  timestamp,
  tenant_id,
  tenant_slug,
  entity,
  entity_id,
  action,
  user_id,
  description,
  event_type,
  details,
  module,
  ip_address,
  url,
  hash,
  previous_hash,
  before_state,
  after_state,
  user_label
)
VALUES (
  gen_random_uuid(),
  NOW(),
  $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17
)
`,
[
  tenant_id,
  tenantSlug,
  entity,
  entity_id,
  action,
  user?.id || null,
  description,
  event_type,
  details,
  module,
  ip,
  url,
  hash,
  previous_hash,
  before_state,
  after_state,
  user?.email || null
]
);

  } catch (err) {

    console.error('❌ AUDIT WRITE FAILED:', err.message);

  }

}

/* -------------------------------------------------- */
/* 🚨 ERROR LOG */
/* -------------------------------------------------- */

async function logError({
  message,
  stack = null,
  context = {}
}) {

  try {

    await corePool.query(
      `
      INSERT INTO audit_errors (
        id,
        timestamp,
        message,
        stack,
        context
      )
      VALUES (
        gen_random_uuid(),
        NOW(),
        $1,$2,$3
      )
      `,
      [
        message,
        stack,
        context
      ]
    );

  } catch (err) {

    console.error('❌ AUDIT ERROR LOG FAILED:', err.message);

  }

}

/* -------------------------------------------------- */

module.exports = {
  logAudit,
  logError
};