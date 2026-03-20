'use strict';

async function loadUserByEmail(client, emailNorm) {

  const result = await client.query(
    `
    SELECT
      id,
      email,
      password,
      role_id,
      tenant_id,
      must_change_pw,
      last_pw_change,
      system_role,
      failed_login_attempts,
      locked_until
    FROM users
    WHERE lower(email) = $1
      AND deleted_at IS NULL
    LIMIT 1
    `,
    [emailNorm]
  );

  return result?.rows?.[0] || null;

}

module.exports = {
  loadUserByEmail
};