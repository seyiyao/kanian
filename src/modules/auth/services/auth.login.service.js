'use strict';

const {
  safeFlashAndRedirect,
  safeSessionSave
} = require('./auth.login.helpers');

const {
  loadUserByEmail
} = require('./auth.login.user.service');

const {
  checkAccountLocked,
  registerFailedLogin,
  lockAccount,
  resetLoginCounter
} = require('./auth.login.security.service');

const {
  verifyPassword
} = require('./auth.login.password.service');

const {
  buildLoginSession
} = require('./auth.login.session-builder.service');

const {
  auditLoginFailed,
  auditLoginSuccess,
  auditAccountLocked
} = require('./auth.login.audit.service');

const {
  loadPermissions
} = require('./auth.permission.service');

async function loginService(req, res, next) {

  if (res.headersSent) return;

  const { email, password } = req.body || {};
  const client = req.pgClient;
  const slug = req.tenantSlug;

  console.log('──────────────── LOGIN DEBUG ────────────────');
  console.log('🔐 [login] attempt', {
    slug,
    hasClient: !!client,
    hasSession: !!req.session,
    email,
    passwordProvided: !!password
  });

  try {

    if (!client) {
      console.error('❌ Kein DB Client');
      return safeFlashAndRedirect(req, res, next, 'error', 'DB Fehler', '/auth/login');
    }

    const emailNorm =
      typeof email === 'string'
        ? email.trim().toLowerCase()
        : null;

    const user = await loadUserByEmail(client, emailNorm);

    if (!user) {

      await auditLoginFailed(req, {
        email: emailNorm,
        reason: 'user_not_found'
      });

      return safeFlashAndRedirect(
        req,
        res,
        next,
        'error',
        '❌ E-Mail oder Passwort falsch.',
        '/auth/login'
      );

    }

    if (user.system_role === 'superadmin') {

      await auditLoginFailed(req, {
        user_id: user.id,
        reason: 'invalid_system_role'
      });

      return safeFlashAndRedirect(
        req,
        res,
        next,
        'error',
        'Systemrolle nicht erlaubt.',
        '/auth/login'
      );

    }

    const locked = await checkAccountLocked(user);

    if (locked) {

      await auditLoginFailed(req, {
        user_id: user.id,
        reason: 'account_locked'
      });

      return safeFlashAndRedirect(
        req,
        res,
        next,
        'error',
        'Account temporär gesperrt.',
        '/auth/login'
      );

    }

    const passwordMatch =
      await verifyPassword(password, user.password);

    if (!passwordMatch) {

      const attempts =
        await registerFailedLogin(client, user.id);

      if (attempts >= 5) {

        await lockAccount(client, user.id);

        await auditAccountLocked(req, user.id);

      }

      await auditLoginFailed(req, {
        user_id: user.id,
        reason: 'wrong_password'
      });

      return safeFlashAndRedirect(
        req,
        res,
        next,
        'error',
        '❌ Passwort falsch.',
        '/auth/login'
      );

    }

    await resetLoginCounter(client, user.id);

    /* ─────────────────────────────────────────
       SESSION BUILDER
       (lädt bereits Permissions + TargetRole)
    ───────────────────────────────────────── */
    
    const sessionUser =
      await buildLoginSession(
        client,
        user,
        slug
      );
    
    /* ─────────────────────────────────────────
       DEBUG
    ───────────────────────────────────────── */
    
    console.log('SESSION USER', {
      id: sessionUser?.id,
      role_id: sessionUser?.role_id,
      system_role: sessionUser?.system_role,
      permissions: sessionUser?.permissions
    });

    console.log('TARGET ROLE', sessionUser.targetRole);
console.log('BEGEHUNGEN ROLE', sessionUser.begehungen);


    req.session.regenerate((err) => {

      if (err) {
        console.error('❌ Session Regeneration fehlgeschlagen:', err);
        return next(err);
      }

      req.session.tenantUser = sessionUser;

      return safeSessionSave(req, res, next, async () => {

        await auditLoginSuccess(req, user.id);

        if (sessionUser.system_role === 'admin') {
          return res.redirect('/admin');
        }

        return res.redirect('/dashboard');

      });

    });

  } catch (error) {

    console.error('❌ LOGIN ERROR', error);

    await auditLoginFailed(req, {
      email,
      reason: 'exception'
    });

    return safeFlashAndRedirect(
      req,
      res,
      next,
      'error',
      'Login Fehler',
      '/auth/login'
    );

  }

}

module.exports = { loginService };