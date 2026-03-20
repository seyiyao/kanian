'use strict';

const express = require('express');
const path = require('path');
const glob = require('glob');
const fs = require('fs');
const crypto = require('crypto');
const helmet = require('helmet');
const cors = require('cors');
const methodOverride = require('method-override');
const csrf = require('csurf');
const expressLayouts = require('express-ejs-layouts');
const cookieParser = require('cookie-parser');
const flash = require('connect-flash');

/* ─────────────────────────────────────────────
   Middlewares
──────────────────────────────────────────── */

const flashMiddleware = require('../../shared/middleware/flash-middleware');
const { globalErrorHandler } = require('@shared/middleware/error.middleware');

const { isAuthenticated } = require('../middleware/tenant-auth.middleware');
const { injectHasPermission } = require('../middleware/permission.middleware');

const auditLogger = require('../middleware/audit.middleware');
const refreshUserPermissions = require('../middleware/refreshUserPermissions');
const defaultViewLocals = require('../middleware/defaults.middleware');

const { authenticateJWT } = require('../middleware/jwt-auth.middleware');
const { apiLimiter } = require('@shared/middleware/rate-limit.middleware');

const { noCache } = require('../middleware/no-cache.middleware');
const { requireSession } = require('../middleware/session-check.middleware');

const serveFile = require('../middleware/fileServe.middleware');

const dynamicSessionMiddleware = require('../session/dynamicSession.middleware');
const detectTenant = require('../middleware/detectTenant.middleware');

const tenantDbMiddleware = require('../tenant/middleware/tenantDb.middleware');

const auditContext = require('../middleware/audit-context.middleware');
const checkTenantAccess = require('../middleware/checkTenantAccess.middleware');

const themeMiddleware = require('../middleware/theme.middleware');

/* ─────────────────────────────────────────────
   Utils
──────────────────────────────────────────── */

const { getEffectiveTenantSlug } = require('../../utils/tenant.utils');

const corePool = require('@core/database/corePool');
const { getTenantPool } = require('@tenant/database/tenantPoolFactory');


/* ─────────────────────────────────────────────
   Middleware Registrierung
──────────────────────────────────────────── */

function registerMiddlewares(app) {

  /* CSP Nonce */

  app.use((req, res, next) => {
    res.locals.cspNonce = crypto.randomBytes(16).toString('base64');
    next();
  });

  /* Helmet */

  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ['\'self\''],
        scriptSrc: [
          '\'self\'',
          (req, res) => `'nonce-${res.locals.cspNonce}'`,
          'https://cdnjs.cloudflare.com',
          'https://cdn.jsdelivr.net'
        ],
        connectSrc: [
          '\'self\'',
          'https://localhost:3000',
          'http://localhost:3000',
          'wss://localhost:3000',
          'ws://localhost:3000',
          'wss://*'
        ],
        styleSrc: [
          '\'self\'',
          '\'unsafe-inline\'',
          'https://fonts.googleapis.com',
          'https://cdnjs.cloudflare.com'
        ],
        fontSrc: [
          '\'self\'',
          'https://fonts.gstatic.com',
          'https://cdnjs.cloudflare.com'
        ],
        imgSrc: ['\'self\'', 'data:', 'https://*'],
        objectSrc: ['\'none\''],
        frameSrc: ['\'self\''],
        frameAncestors: ['\'self\''],
        upgradeInsecureRequests: []
      }
    }
  }));

  app.use(helmet.crossOriginEmbedderPolicy({ policy: 'require-corp' }));
  app.use(helmet.crossOriginOpenerPolicy({ policy: 'same-origin' }));
  app.use(helmet.crossOriginResourcePolicy({ policy: 'same-origin' }));


  /* CORS */

  app.use(cors({
    origin: process.env.CORS_ORIGIN || 'https://yourproductiondomain.com',
    methods: ['GET','POST','PUT','DELETE'],
    credentials: true
  }));


  /* HTTPS Redirect */

  app.use((req,res,next)=>{
    if(
      process.env.NODE_ENV === 'production' &&
      req.headers['x-forwarded-proto'] !== 'https'
    ){
      return res.redirect('https://' + req.headers.host + req.url);
    }
    next();
  });


  /* Parser */

  app.use(express.urlencoded({ extended:true }));
  app.use(express.json());

  app.use(express.static(path.join(__dirname,'../../../public')));
  app.use('/logs',express.static(path.join(__dirname,'../../../logs')));
  app.use('/files',serveFile);

  app.use(expressLayouts);


  /* Session + Tenant */

  app.use(cookieParser());

  app.use(dynamicSessionMiddleware);
  app.use(detectTenant);
  app.use(tenantDbMiddleware);

  app.use(auditLogger);


  /* Flash */

  app.use(flash());
  app.use(flashMiddleware);

  app.use(methodOverride('_method'));


  /* CSRF */

  const csrfProtection = csrf({ cookie:false });

  app.use((req,res,next)=>{

    if(req.path.startsWith('/api')){
      return next();
    }

    csrfProtection(req,res,()=>{

      try{
        res.locals.csrfToken = req.csrfToken();
      }
      catch(err){
        console.warn('⚠️ csrfToken konnte nicht gesetzt werden:',err.message);
      }

      next();

    });

  });


  /* Debug */

  app.get('/debug/tenant',async(req,res)=>{

    try{

      let dbInfo = null;

      if(req.pgClient){

        try{
          const result = await req.pgClient.query(
            'SELECT current_database(), current_user'
          );
          dbInfo = result.rows[0];
        }
        catch(err){
          dbInfo = { error: err.message };
        }

      }

      res.json({
        message:'🧪 Tenant-Debug',
        url:req.originalUrl,
        tenantSlug:req.tenantSlug || null,
        tenant_id:req.tenant_id || null,
        session:{
          tenant:req.session?.tenant || null,
          tenant_id:req.session?.tenant_id || null,
          user:req.session?.user || null
        },
        user:req.user || null,
        hasPgClient:!!req.pgClient,
        dbInfo,
        headersSent:res.headersSent
      });

    }
    catch(err){
      console.error('❌ Fehler in /debug/tenant:',err.message);
      res.status(500).json({error:err.message});
    }

  });


  app.get('/debug/session-test',(req,res)=>{

    req.session.hello = req.session.hello || 0;
    req.session.hello++;

    req.session.save(err=>{

      if(err){
        return res.status(500).send(
          '❌ Fehler beim Speichern: ' + err.message
        );
      }

      res.send('✅ Session-Wert hello=' + req.session.hello);

    });

  });


  app.use(auditContext);


  /* Superadmin Setup Check */

  app.use(async (req,res,next)=>{

    let client;

    try{

      const slug = getEffectiveTenantSlug(req);

      client = await getTenantPool(slug).connect();

      const countRes = await client.query(
        'SELECT COUNT(*) FROM users'
      );

      res.locals.superadminSetupAllowed =
        parseInt(countRes.rows[0].count,10) === 0;

    }
    catch(err){

      console.warn(
        '⚠️ Fehler beim Check für superadminSetupAllowed:',
        err.message
      );

      res.locals.superadminSetupAllowed = false;

    }
    finally{

      if(client) client.release();

    }

    next();

  });


  /* Global */

  app.use(defaultViewLocals);
  app.use(injectHasPermission);


  /* Authenticated Routes */

  const authenticatedRoutes = [
    '/dashboard',
    '/standards',
    '/standards/hygiene',
    '/facility',
    '/admin'
  ];

  app.use(
    authenticatedRoutes,
    isAuthenticated,
    noCache,
    requireSession
  );


  /* API */

  app.use(
    '/api',
    apiLimiter,
    authenticateJWT,
    require('../../modules/api/index')
  );

  app.use(['/facility','/tasks'],apiLimiter);


  app.use(checkTenantAccess);
  app.use(themeMiddleware);


  /* 404 */

  app.use((req,res)=>{

    res.status(404).render('error',{
      errorCode:404,
      errorTitle:'Seite nicht gefunden',
      errorMessage:`🚫 Die Seite ${req.originalUrl} wurde nicht gefunden.`
    });

  });


  /* CSRF Error */

  app.use((err,req,res,next)=>{

    if(err.code === 'EBADCSRFTOKEN'){

      console.error('🚫 CSRF Fehler:',err.message);

      return res.status(403).render('error',{
        layout:'layout',
        title:'Ungültiges Formular',
        bodyClass:'error-page',
        errorCode:403,
        errorTitle:'Ungültiges Formular',
        errorMessage:'Deine Sitzung ist abgelaufen oder das Formular ist ungültig. Bitte versuche es erneut.',
        user:req.session?.user || null
      });

    }

    next(err);

  });


  /* Global Error */

  app.use(globalErrorHandler);

}

module.exports = { registerMiddlewares };