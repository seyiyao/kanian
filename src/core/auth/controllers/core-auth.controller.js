'use strict';

const bcrypt = require('bcrypt');
const corePool = require('@core/database/corePool');
const crypto = require('crypto');

const LOGIN_FAIL_DELAY_MS =
parseInt(process.env.LOGIN_FAIL_DELAY_MS || '400', 10);

const ALLOWED_CORE_ROLES =
new Set(['owner', 'superadmin']);


/* =====================================
   LOGIN FORM
===================================== */

exports.showLogin = (req, res) => {

  if (req.session?.coreUser) {
    return res.redirect('/core/admin');
  }

  res.locals.bodyClass = 'auth-page';

  return res.render('login', {
    layout: 'core-layout',
    title: 'Core Login',
    csrfToken: req.csrfToken ? req.csrfToken() : ''
  });

};


/* =====================================
   LOGIN
===================================== */

exports.login = async (req, res) => {

  const email =
    String(req.body.email || '').trim();

  const password =
    String(req.body.password || '');

  if (!email || !password) {

    req.flash('error', 'E-Mail und Passwort erforderlich.');

    return res.redirect('/core/login');

  }

  try {

    const result = await corePool.query(
      `
      SELECT id,email,password,role,name
      FROM core_users
      WHERE lower(email)=lower($1)
      LIMIT 1
      `,
      [email]
    );

    if (!result.rowCount) {

      await new Promise(r =>
        setTimeout(r, LOGIN_FAIL_DELAY_MS)
      );

      req.flash('error', 'Benutzer nicht gefunden.');

      return res.redirect('/core/login');

    }

    const user = result.rows[0];

    const match =
      await bcrypt.compare(password, user.password);

    if (!match) {

      await new Promise(r =>
        setTimeout(r, LOGIN_FAIL_DELAY_MS)
      );

      req.flash('error', 'Passwort falsch.');

      return res.redirect('/core/login');

    }

    if (!ALLOWED_CORE_ROLES.has(user.role)) {

      req.flash('error', 'Kein Core-Zugang.');

      return res.redirect('/core/login');

    }

    await new Promise((resolve, reject) => {

      req.session.regenerate(err => {

        if (err) return reject(err);

        req.session.coreUser = {

          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          loginAt: new Date()

        };

        req.session.csrfSecret =
          crypto.randomBytes(24).toString('hex');

        req.session.save(saveErr => {

          if (saveErr) return reject(saveErr);

          resolve();

        });

      });

    });

    return res.redirect('/core/admin');

  } catch (err) {

    console.error('Core Login Fehler:', err);

    req.flash('error', 'Login Fehler');

    return res.redirect('/core/login');

  }

};


/* =====================================
   LOGOUT
===================================== */

exports.logout = (req, res) => {

  req.session.destroy(() => {

    res.clearCookie('core.sid', {
      path: '/'
    });

    return res.redirect('/core/login');

  });

};