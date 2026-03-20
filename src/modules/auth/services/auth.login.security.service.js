'use strict';

async function checkAccountLocked(user) {

  const lockedUntil = user.locked_until
    ? new Date(user.locked_until).getTime()
    : null;

  if (lockedUntil && Date.now() < lockedUntil) {
    return true;
  }

  return false;

}

async function registerFailedLogin(client, userId) {

  const failResult = await client.query(
  `
  UPDATE users
  SET
    failed_login_attempts = failed_login_attempts + 1,
    last_failed_login = now()
  WHERE id = $1
  RETURNING failed_login_attempts
  `,
  [userId]
  );

  return failResult.rows[0].failed_login_attempts;

}

async function lockAccount(client, userId) {

  await client.query(
  `
  UPDATE users
  SET
    locked_until = now() + interval '15 minutes',
    failed_login_attempts = 0
  WHERE id = $1
  `,
  [userId]
  );

}

async function resetLoginCounter(client, userId) {

  await client.query(
  `
  UPDATE users
  SET
    failed_login_attempts = 0,
    locked_until = NULL,
    last_login = now()
  WHERE id = $1
  `,
  [userId]
  );

}

module.exports = {
  checkAccountLocked,
  registerFailedLogin,
  lockAccount,
  resetLoginCounter
};