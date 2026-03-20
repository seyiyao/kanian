const express = require('express');
const router = express.Router();

const { requirePermission } =
  require('@tenant/middleware/permission.middleware');

const dashboardCtrl = require('../controllers/dashboard.controller');

router.get('/',
  requirePermission('module.dashboard'),
  dashboardCtrl.dashboardMain
);

module.exports = router;