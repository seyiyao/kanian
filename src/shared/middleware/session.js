'use strict';

const session = require('express-session');
const pgSession = require('connect-pg-simple')(session);
const { createSafePool } = require('../database/pgSafe');

const IS_PROD = process.env.NODE_ENV === 'production';
const FORCE_HTTP = process.env.FORCE_HTTP === 'true';

/**
 * Domain-neutrale Session-Factory
 */
function buildSession({
  connectionString,
  secret,
  cookieName,
  tableName,
  cookieDomain
}) {
  if (!connectionString) {
    throw new Error('Session connectionString fehlt.');
  }

  if (!secret) {
    throw new Error('Session secret fehlt.');
  }

  const pool = createSafePool({ connectionString });

  return session({
    proxy: IS_PROD,
    name: cookieName,
    secret,
    resave: false,
    saveUninitialized: false,
    rolling: true,
    store: new pgSession({
      pool,
      tableName,
      pruneSessionInterval: 600
    }),
    cookie: {
      httpOnly: true,
      secure: IS_PROD && !FORCE_HTTP,
      sameSite: 'lax',
      path: '/',
      maxAge: 1000 * 60 * 60 * 8,
      domain: cookieDomain
    }
  });
}

module.exports = { buildSession };