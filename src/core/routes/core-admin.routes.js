'use strict';

const express = require('express');
const router = express.Router();

/* =====================================================
   Middleware
===================================================== */

const { isCoreAuthenticated } =
require('../middleware/core-auth.middleware');


/* =====================================================
   Controller
===================================================== */

const coreDashboardCtrl =
require('../dashboard/controllers/core-dashboard.controller');

const tenantsCtrl =
require('../tenants/controllers/tenants.controller');


/* =====================================================
   Sub-Routes
===================================================== */

const setupTokenRoutes =
require('../setup-token/routes/setup-token.routes');

const coreAuditRoutes =
require('../audit/routes/core-audit.routes');

const auditReportsRoutes =
require('../audit/routes/audit-reports.routes');


/* =====================================================
   🔒 Core Admin Schutz
===================================================== */

router.use(isCoreAuthenticated);


/* =====================================================
   🧠 Debug Session Check
===================================================== */

router.use((req, res, next) => {

  if (process.env.NODE_ENV !== 'production') {

    console.log('──────────────────────────────');
    console.log('🧩 [CoreRouter Debug]');
    console.log('Session-ID:', req.sessionID);
    console.log('coreUser:', req.session?.coreUser ? '✅' : '❌');
    console.log('──────────────────────────────');
  
  }
  next();

});


/* =====================================================
   📚 Unterrouten
===================================================== */

router.use(coreAuditRoutes);

router.use(auditReportsRoutes);

router.use('/setup-tokens', setupTokenRoutes);


/* =====================================================
   🏢 Tenant Verwaltung
===================================================== */

router.get(
  '/tenants',
  tenantsCtrl.listTenants
);

router.post(
  '/tenants/create',
  tenantsCtrl.createTenant
);

router.post(
  '/tenants/update',
  tenantsCtrl.updateTenant
);

router.post(
  '/tenants/toggle',
  tenantsCtrl.toggleTenant
);


/* =====================================================
   🏠 Core Dashboard
===================================================== */

router.get(
  '/',
  coreDashboardCtrl.dashboard
);


/* =====================================================
   Export
===================================================== */

module.exports = router;