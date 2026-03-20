'use strict';

require('module-alias/register');

const express = require('express');
const helmet = require('helmet');
const path = require('path');
const crypto = require('crypto');
const cookieParser = require('cookie-parser');
const expressLayouts = require('express-ejs-layouts');
const glob = require('glob');

/* Shared Middleware */
/* Shared Middleware */
const { buildSession } = require('../src/shared/middleware/session');
const { buildCsrf } = require('../src/shared/middleware/csrf');
const { buildFlash } = require('../src/shared/middleware/flash');
const { globalErrorHandler } = require('@shared/middleware/error.middleware');
const csrfDebugMiddleware = require('@shared/middleware/csrf-debug.middleware');
const { apiLimiter } = require('../src/shared/middleware/rate-limit.middleware');
/* Auth Protection */
const {
  isTenantAuthenticated,
  blockAdminFromModules
} = require('@tenant/middleware/tenant-auth.middleware');

/* Routes */
const tenantAuthRoutes = require('../src/modules/auth/routes/auth.routes');
const profileRoutes = require('../src/modules/auth/routes/profile.routes');
const tenantRoutes = require('@tenant/routes/tenant.routes');
const adminRoutes = require('../src/modules/admin/routes/admin.routes');

/* Tenant Middleware */
const tenantDbMiddleware = require('@tenant/middleware/tenantDb.middleware');
const detectTenant = require('@tenant/middleware/detectTenant.middleware');
const { injectHasPermission } =
  require('@tenant/middleware/permission.middleware');

const { escapeHtml } = require('../src/utils/sanitize.util');

const app = express();
/* ─────────────────────────────────────────
   SYSTEM HEALTH (kein Tenant notwendig)
───────────────────────────────────────── */
app.get('/health', async (req, res) => {

  try {

    const { getTenantPool } = require('@tenant/database/tenantPoolFactory');

    const pool = getTenantPool(process.env.DEV_TENANT_FALLBACK || 'demo');

    await pool.query('SELECT 1');

    res.json({
      app: 'ok',
      db: 'ok'
    });

  } catch (err) {

    res.status(500).json({
      app: 'ok',
      db: 'error'
    });

  }

});

app.disable('x-powered-by');
app.set('trust proxy', 1);
const PORT = process.env.TENANT_PORT || 3002;

app.locals.assetVersion = process.env.ASSET_VERSION || '1.0.0';


/* ─────────────────────────────────────────
   SECURITY (HELMET + CSP)
───────────────────────────────────────── */

app.use((req, res, next) => {

  const nonce = crypto.randomBytes(16).toString('base64');
  res.locals.cspNonce = nonce;

  helmet({

    crossOriginEmbedderPolicy: false,
    crossOriginOpenerPolicy: { policy: 'same-origin' },
    crossOriginResourcePolicy: { policy: 'same-origin' },
    referrerPolicy: { policy: 'no-referrer' },

    contentSecurityPolicy: {

      useDefaults: true,

      directives: {

        defaultSrc: ["'self'"],

        connectSrc: [
          "'self'",
          "ws:",
          "wss:"
        ],

        scriptSrc: [
          "'self'",
          `'nonce-${nonce}'`,
          "https://cdnjs.cloudflare.com",
          "https://cdn.jsdelivr.net",
          "https://unpkg.com"
        ],

        styleSrc: [
          "'self'",
          "'unsafe-inline'",
          "https://fonts.googleapis.com"
        ],

        fontSrc: [
          "'self'",
          "https://fonts.gstatic.com"
        ],

        imgSrc: [
          "'self'",
          "data:",
          "https://*"
        ],

        objectSrc: ["'none'"],
        frameSrc: ["'self'"]

      }

    }

  })(req, res, next);

});


/* ─────────────────────────────────────────
   REQUEST LOG
───────────────────────────────────────── */
app.use((req, res, next) => {

  console.log(`🌐 [Tenant] ${req.method} ${req.originalUrl}`);

  next();

});

/* ─────────────────────────────────────────
   TENANT DETECTION
───────────────────────────────────────── */

app.use(detectTenant);

/* ─────────────────────────────────────────
   TENANT DB CONNECTION
───────────────────────────────────────── */

app.use(tenantDbMiddleware);



/* ─────────────────────────────────────────
   BASIC MIDDLEWARE
───────────────────────────────────────── */

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());

const methodOverride = require('method-override');

// unterstützt _method im POST Body
app.use(methodOverride(function (req) {

  if (req.body && typeof req.body === 'object' && '_method' in req.body) {

    const method = req.body._method;
    delete req.body._method;

    return method;

  }

}));

/* ─────────────────────────────────────────
   STATIC FILES
───────────────────────────────────────── */

app.use(express.static(path.join(__dirname, '../public')));


/* ─────────────────────────────────────────
   SESSION
───────────────────────────────────────── */
app.use(buildSession({
  connectionString: process.env.TENANT_DB_DEMO,
  secret: process.env.TENANT_SESSION_SECRET,
  cookieName: 'tenant.sid',
  tableName: 'tenant_sessions',
  cookieDomain:
    process.env.NODE_ENV === 'production'
      ? process.env.COOKIE_DOMAIN
      : undefined
}));


/* ─────────────────────────────────────────
   SESSION → TENANT USER SYNC
   (Enterprise hardened – backward compatible)
───────────────────────────────────────── */
app.use((req, res, next) => {

  const user = req.session?.tenantUser;

  if (user) {

    // canonical request context
    req.tenantUser = user;

    // 🟢 Mandant-Kontext (Enterprise canonical)
    req.mandant_id = user.tenant_id || null;

    // legacy compatibility (old modules)
    req.session.user = user;

    // views
    res.locals.user = user;

  }

  next();

});

/* ─────────────────────────────────────────
   ADMIN ISOLATION
   (nach User-Kontext Initialisierung)
───────────────────────────────────────── */
app.use(blockAdminFromModules);

/* ─────────────────────────────────────────
   CORE ↔ TENANT SESSION ISOLATION
───────────────────────────────────────── */

app.use((req, res, next) => {

  if (req.session?.coreUser) {

    console.error('🚫 Core-Session im Tenant erkannt');

    return res.status(403).send('Unzulässige Session-Konstellation.');

  }

  next();

});


/* ─────────────────────────────────────────
   FLASH + CSRF
───────────────────────────────────────── */

app.use(...buildFlash());
app.use(...buildCsrf()); // 🔥 statt buildCsrf()
app.use((req, res, next) => {
  if (typeof res.locals.csrfToken === 'undefined') {
    res.locals.csrfToken = '';
  }
  next();
});
// 🧪 CSRF DEBUG (nur Development)
if (process.env.NODE_ENV === 'development') {
  app.use(csrfDebugMiddleware);
}

/* ─────────────────────────────────────────
   VIEWS
───────────────────────────────────────── */

app.set('view engine', 'ejs');
app.use(expressLayouts);
app.set('layout', 'layout');

const viewDirs = [

  path.resolve(__dirname, '../src/views'),
  path.resolve(__dirname, '../views')

];

glob.sync('src/modules/**/views').forEach(v => {

  viewDirs.push(path.resolve(__dirname, '../' + v));

});

app.set('views', viewDirs);

/* ─────────────────────────────────────────
   LOCALS
───────────────────────────────────────── */

app.use((req, res, next) => {

  res.locals.user = req.tenantUser || null;
  res.locals.escapeHtml = escapeHtml;
  res.locals.currentPath = req.originalUrl;
  res.locals.tenantSlug = req.tenantSlug || null;
  res.locals.title = 'Tenant – Kanian';

  next();

});


/* ─────────────────────────────────────────
   PERMISSIONS
───────────────────────────────────────── */

app.use(injectHasPermission);


/* ─────────────────────────────────────────
   AUTH ROUTES (NO AUTH REQUIRED)
───────────────────────────────────────── */

app.use('/', tenantAuthRoutes);
app.use('/', profileRoutes);


/* ─────────────────────────────────────────
   AUTH GATE (GLOBAL TENANT AUTH)
───────────────────────────────────────── */

app.use('/', isTenantAuthenticated);

/* ─────────────────────────────────────────
   ADMIN ROUTES
───────────────────────────────────────── */

app.use('/admin', adminRoutes);

/* ─────────────────────────────────────────
   TENANT PRODUCT ROUTES
───────────────────────────────────────── */

app.use('/', tenantRoutes);


/* ─────────────────────────────────────────
   HEALTH
───────────────────────────────────────── */

app.get('/ping', (req, res) => {

  if (req.tenantUser) {
    return res.status(200).json({
      alive: true,
      user: req.tenantUser.email
    });
  }

  res.status(401).json({ alive: false });

});

/* ─────────────────────────────────────────
   404
───────────────────────────────────────── */

app.use((req, res, next) => {

  if (res.headersSent) return next();

  const layout =
    req.originalUrl.startsWith('/admin')
      ? 'admin-layout'
      : 'layout';

  res.status(404).render('error', {

    layout,
    title: '404 – Nicht gefunden',
    errorCode: 404,
    errorTitle: 'Seite nicht gefunden',
    errorMessage: `Die Seite ${req.originalUrl} existiert nicht.`

  });

});

/* ─────────────────────────────────────────
   ERROR HANDLER
───────────────────────────────────────── */

app.use(globalErrorHandler);


/* ─────────────────────────────────────────
   SERVER
───────────────────────────────────────── */

if (require.main === module) {

  const http = require('http');
  const server = http.createServer(app);

  server.listen(PORT, () => {

    console.log('──────────────────────────────────────────────');
    console.log(`🏢 TENANT läuft auf https://<tenant>.localhost:${PORT}`);
    console.log('🔐 Cookie: tenant.sid');
    console.log('──────────────────────────────────────────────');

  });

}

module.exports = app;