'use strict';

async function resolveQMB(pgClient, tenant_id) {

  // --------------------------------------------------
  // 1️⃣ QMB über system_role (STABIL!)
  // --------------------------------------------------
  const res = await pgClient.query(
    `
    SELECT u.id
    FROM users u
    WHERE u.tenant_id = $1
      AND u.system_role = 'qm'
      AND u.deleted_at IS NULL
    ORDER BY u.created_at ASC
    LIMIT 1
    `,
    [tenant_id]
  );

  if (res.rows.length) {
    return res.rows[0].id;
  }

  // --------------------------------------------------
  // 2️⃣ FALLBACK → Management
  // --------------------------------------------------
  const fallback = await pgClient.query(
    `
    SELECT u.id
    FROM users u
    WHERE u.tenant_id = $1
      AND u.system_role = 'management'
      AND u.deleted_at IS NULL
    ORDER BY u.created_at ASC
    LIMIT 1
    `,
    [tenant_id]
  );

  if (fallback.rows.length) {
    return fallback.rows[0].id;
  }

  // --------------------------------------------------
  // 3️⃣ LAST RESORT → irgendein aktiver User
  // --------------------------------------------------
  const last = await pgClient.query(
    `
    SELECT u.id
    FROM users u
    WHERE u.tenant_id = $1
      AND u.deleted_at IS NULL
    ORDER BY u.created_at ASC
    LIMIT 1
    `,
    [tenant_id]
  );

  return last.rows.length ? last.rows[0].id : null;
}

module.exports = {
  resolveQMB
};