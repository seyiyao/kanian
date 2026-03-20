'use strict';

require('dotenv').config();
require('module-alias/register');
require('@core/jobs/integrityCheck.job');

const express = require('express');
const path = require('path');
const expressLayouts = require('express-ejs-layouts');
const cookieParser = require('cookie-parser');
const flash = require('connect-flash');
const csrf = require('csurf');
const crypto = require('crypto');
const glob = require('glob');

const { buildSession } = require('../src/shared/middleware/session');

const { globalErrorHandler } =
require('@shared/middleware/error.middleware');
/* ─────────────────────────────
   Core Router
───────────────────────────── */

const coreAuthRoutes =
require('@core/auth/routes/core-auth.routes');

const coreAdminRoutes =
require('@core/routes/core-admin.routes');

/* ─────────────────────────────
   App
───────────────────────────── */
const app = express();

app.disable('x-powered-by');
app.set('trust proxy', 1);
/* ─────────────────────────────
   Request Logging
───────────────────────────── */

app.use((req,res,next)=>{
  console.log(
    '🌐 [CORE]',
    req.method,
    req.originalUrl,
    'Host:',
    req.hostname
  );
  next();
});

/* ─────────────────────────────
   Body / Cookies
───────────────────────────── */

app.use(express.urlencoded({ extended:true }));
app.use(express.json());
app.use(cookieParser());

/* ─────────────────────────────
   Session
───────────────────────────── */

app.use(buildSession({

  connectionString:
    process.env.CORE_DB,

  secret:
    process.env.CORE_SESSION_SECRET,

  cookieName:
    'core.sid',

  tableName:
    'core_sessions',

    cookieDomain:
    process.env.NODE_ENV === 'production'
      ? process.env.COOKIE_DOMAIN
      : 'localhost'

}));

/* ─────────────────────────────
   HARD SESSION ISOLATION
───────────────────────────── */

app.use((req,res,next)=>{

  if(req.session?.tenantUser){

    console.error(
      '🚫 Tenant Session im Core erkannt'
    );

    return res
      .status(403)
      .send('Session-Isolation verletzt');

  }

  next();

});

/* ─────────────────────────────
   Security Headers + CSP
───────────────────────────── */

app.use((req,res,next)=>{

  res.setHeader('X-Frame-Options','DENY');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Referrer-Policy','no-referrer');
  res.setHeader('X-XSS-Protection','1; mode=block');

  next();

});

/* ─────────────────────────────
   CSP Nonce (für sichere Inline-Scripts)
───────────────────────────── */

app.use((req,res,next)=>{

  const nonce = crypto
    .randomBytes(16)
    .toString('base64');

  res.locals.cspNonce = nonce;

  next();

});

/* ─────────────────────────────
   Content Security Policy
───────────────────────────── */

app.use((req,res,next)=>{

  const nonce = res.locals.cspNonce;

  res.setHeader(
    'Content-Security-Policy',
    `
      default-src 'self';
      script-src 'self' 'nonce-${nonce}';
      style-src 'self' 'unsafe-inline';
      img-src 'self' data:;
      font-src 'self';
      connect-src 'self';
      frame-ancestors 'none';
    `.replace(/\n/g,' ')
  );

  next();

});

/* ─────────────────────────────
   CSRF Secret
───────────────────────────── */

app.use((req,res,next)=>{

  if(!req.session.csrfSecret){

    req.session.csrfSecret =
      crypto.randomBytes(24).toString('hex');

  }

  next();

});

/* ─────────────────────────────
   Flash
───────────────────────────── */

app.use(flash());

/* ─────────────────────────────
   CSRF Protection
───────────────────────────── */

const csrfProtection = csrf({ cookie:false });

app.use((req,res,next)=>{

  const p = req.path.toLowerCase();

  if(

    p.startsWith('/core/login') ||
    p.startsWith('/api') ||
    p.startsWith('/public')

  ){

    return next();

  }

  return csrfProtection(req,res,next);

});

/* ─────────────────────────────
   Static Files
───────────────────────────── */

app.use(
  express.static(
    path.resolve(__dirname,'../public')
  )
);

/* ─────────────────────────────
   View Engine
───────────────────────────── */

app.set('view engine','ejs');

app.use(expressLayouts);

app.set('layout','core-layout');

/* Views automatisch laden */

const viewDirs = [
  path.resolve(__dirname,'../views')
];

glob.sync('src/core/**/views')
.forEach(v => {

  viewDirs.push(
    path.resolve(__dirname,'../'+v)
  );

});

app.set('views',viewDirs);

/* ─────────────────────────────
   Locals
───────────────────────────── */

app.use((req,res,next)=>{

  res.locals.flash =
    req.flash();

  res.locals.coreUser =
    req.session?.coreUser || null;

  res.locals.title =
    res.locals.title || 'Core';

  res.locals.bodyClass = '';

  if(typeof req.csrfToken === 'function'){

    res.locals.csrfToken =
      req.csrfToken();

  }

  next();

});

/* ─────────────────────────────
   Routes
───────────────────────────── */

app.use('/core', coreAuthRoutes);

app.use('/core/admin', coreAdminRoutes);

/* Root Redirect */

app.get('/',(req,res)=>{

  if(req.session?.coreUser){

    return res.redirect('/core/admin');

  }

  return res.redirect('/core/login');

});

/* Health Check */

app.get('/core/ping',(req,res)=>{

  if(req.session?.coreUser){

    req.session.touch();

    return res.json({
      alive:true,
      user:req.session.coreUser.email
    });

  }

  res.status(401).json({
    alive:false
  });

});

/* ─────────────────────────────
   Internal Setup API
───────────────────────────── */

const setupApi =
require('@core/setup-token/api/setup.api');

app.use('/api/internal/setup', setupApi);

/* ─────────────────────────────
   404
───────────────────────────── */

app.use((req,res)=>{

  res.status(404).render('error',{
    layout:'core-layout',
    title:'404',
    errorTitle:'Seite nicht gefunden',
    errorMessage:req.originalUrl
  });

});

/* ─────────────────────────────
   Global Error Handler
───────────────────────────── */
app.use(globalErrorHandler);

module.exports = app;